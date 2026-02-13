from fastapi import FastAPI, Depends, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from typing import Annotated
from pydantic import BaseModel
from fastapi import HTTPException
import models
from database import engine, SessionLocal
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from passlib.context import CryptContext
import jwt  # JSON WEB TOKEN
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")

ALGORITHM = "HS256"
TOKEN_EXPIRE = 30

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# list of active connections


class ConnectionManager:
    def __init__(self):
        self.active_connections = []

    async def connect(self, websocket, user_id: int, role: str):
        await websocket.accept()
        # store websocket and user info
        self.active_connections.append({
            "websocket": websocket,
            "user_id": user_id,
            "role": role
        })

    def disconnect(self, websocket: WebSocket):
        self.active_connections = [
            conn for conn in self.active_connections if conn["websocket"] != websocket
        ]

    async def broadcast_to_driver(self, data):
        for connection in self.active_connections:
            if connection["role"] == "driver":
                await connection["websocket"].send_json(data)

    async def broadcast_to_rider(self, data):
        for connection in self.active_connections:
            if connection["role"] == "rider":
                await connection["websocket"].send_json(data)


manager = ConnectionManager()


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    # token from query params
    token = websocket.query_params.get("token")
    print(f"WS Connect attempt. Token: {token[:10]}...")

    if not token:
        print("WS Error: No token provided")
        await websocket.close(code=1008)  # policy violation
        return
    db = SessionLocal()
    try:
        user_data = verify_token(token)
        user = db.query(models.User).filter(
            models.User.email == user_data.email).first()
        if not user:
            print("WS Error: User not found")
            await websocket.close(code=1008)
            return

        print(f"WS Connected: {user.username} ({user.role})")


    # Step 1: accept and add to active connection
        await manager.connect(websocket, user.id, user.role)

        while True:  # Step 2: keep listening
            data = await websocket.receive_json()  # Step 3: wait for a message
            
            msg_type = data.get("type")
            msg_content = data.get("message")
            
            print("type: ", msg_type, "Message: ", msg_content)

            # send to all connected client
            if msg_type == "ride_request":
                await manager.broadcast_to_driver(data)

            if msg_type == "accept_request":
                await manager.broadcast_to_rider(data)

            if msg_type == "complete_request":
                await manager.broadcast_to_rider(data)

            if msg_type == "location_update" and user.role == "driver":
                # update driver location
                lat = data.get("lat")
                lng = data.get("lng")
                
                # Broadcast to riders
                await manager.broadcast_to_rider({
                    "type": "driver_location",
                    "driver_id": user.id,
                    "lat": lat,
                    "lng": lng
                })

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        print("Client disconnected")  # Step 5: handle disconnect
    finally:
        db.close()

# to remove all details in the table
# models.Base.metadata.drop_all(bind=engine)

# add to tabale
models.Base.metadata.create_all(bind=engine)
# hashing the password using argon2
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")
# bearer is the token were getting back
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


db_dependency = Annotated[Session, Depends(get_db)]

# response model makes the password not to be visible


class CreateUser(BaseModel):
    username: str
    email: str
    phone: str
    role: str
  #  password_hash: str


class UserLogin(BaseModel):
    username: str
    email: str
    phone: str
    role: str
    password: str


class CreateRide(BaseModel):
    pickup_location: str
    dropoff_location: str


class DriverInfo(BaseModel):
    vehicle_type: str
    license_number: str
    location: str

# to be able to access the whole API system


class Token(BaseModel):
    access_token: str
    token_type: str

# the token gets linked to the email when the user gets authenticated


class TokenData(BaseModel):
    email: Optional[str] = None

# security Functions


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


# create a token

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def verify_token(token: str) -> TokenData:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="could not verify credentials",
                headers={"WWW-Authenticate": "Bearer"}
            )
        return TokenData(email=email)
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="could not verify credentials",
            headers={"WWW-Authenticate": "Bearer"}
        )


# Auth Dependencies
# this function depends on having a token for it to be executed and also depends on db
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    token_data = verify_token(token)
    user = db.query(models.User).filter(
        models.User.email == token_data.email).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User doessn't exists",
            headers={"WWW-Authenticate": "Bearer"}
        )
    return user


def get_current_active_user(current_user: models.User = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(
            status_code=404,
            detail="Inactive User",
        )
    return current_user


@app.post('/create-user', response_model=CreateUser)
def create_user(user: UserLogin, db: db_dependency):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(
            status_code=409,
            detail="The User exists already",
        )

    hashed_password = get_password_hash(user.password)

    db_user = models.User(
        username=user.username,
        email=user.email,
        phone=user.phone,
        role=user.role,
        password_hash=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return user


@app.get("/profile", response_model=CreateUser)
def get_profile(current_user: models.User = Depends(get_current_active_user)):
    return current_user


@app.post("/token", response_model=Token)
async def create_token_login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], db: db_dependency):

    user = db.query(models.User).filter(
        models.User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=400, detail="Incorrect username or password")

    if not user.is_active:
        raise HTTPException(
            status_code=400, detail="Inactive User")

    access_token_expires = timedelta(minutes=TOKEN_EXPIRE)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/verify_token")
def verify_token_endpoints(current_user: models.User = Depends(get_current_active_user)):

    return {
        "valid": True,
        "user": {
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,

        }
    }


@app.post("/driver-info")
def driver_data(driverinfo: DriverInfo, db: db_dependency,  current_user: models.User = Depends(get_current_active_user)
                ):

    if current_user.role != "driver":
        raise HTTPException(
            status_code=409,
            detail="Not a driver")

    driverinfo = models.Driver(
        user_id=current_user.id,
        vehicle_type=driverinfo.vehicle_type,
        license_number=driverinfo.license_number,
        location=driverinfo.location
    )
    db.add(driverinfo)
    db.commit()
    db.refresh(driverinfo)
    return driverinfo


@app.post("/request-ride")
async def request_ride(db: db_dependency, ride: CreateRide, current_user: models.User = Depends(get_current_active_user)):
    if current_user.role != "rider":
        raise HTTPException(
            status_code=409,
            detail="Not a rider")

    driver = db.query(models.User).filter(
        models.User.role == 'driver').first()
    if not driver:
        raise HTTPException(
            status_code=400, detail="There is no driver")

    db_ride = models.Ride(
        driver_id=None,
        rider_id=current_user.id,
        pickup_location=ride.pickup_location,
        dropoff_location=ride.dropoff_location,
        status="requested"
    )
    db.add(db_ride)
    db.commit()
    db.refresh(db_ride)

    await manager.broadcast_to_driver({
        "type": "notification",
        "message": f"New ride from {current_user.username} , Ride ID : {db_ride.id} at {ride.pickup_location}"
    })

    return {"ride_id": db_ride.id,
            "status": db_ride.status}


@app.get("/get-all-ride")
def get_all_ride(db: db_dependency, current_user: models.User = Depends(get_current_active_user)):
    if current_user.role != "driver":
        raise HTTPException(
            status_code=409,
            detail="Not a driver"
        )
    rides = db.query(models.Ride).all()
    return rides


@app.post("/accept-request")
async def accept_request(db: db_dependency, ride_id: int, current_user: models.User = Depends(get_current_active_user)):
    if current_user.role != "driver":
        raise HTTPException(
            status_code=409,
            detail="Not a driver")

    db_ride = db.query(models.Ride).filter(models.Ride.id == ride_id,

                                           ).first()

    if not db_ride:
        raise HTTPException(
            status_code=400, detail="No ride available")

    if db_ride.status != "requested":
        raise HTTPException(
            status_code=409,
            detail="Ride has not been requested ")

    db_ride.status = "accepted"
    db_ride.driver_id = current_user.id
    db.add(db_ride)
    db.commit()
    db.refresh(db_ride)

    await manager.broadcast_to_rider({"type": "notification",
                                      "message": f"Ride ID:{ride_id} has been accepted by {current_user.username}"})

    return {
        "id": ride_id,
        "status": db_ride.status,
        "driver_id": db_ride.driver_id,
        "rider_id": db_ride.rider_id}


@app.get("/get-accept-profile")
def get_accept_profile(
    ride_id: int,
    db: db_dependency,
    current_user: models.User = Depends(get_current_active_user)
):
    if current_user.role != "rider":
        raise HTTPException(
            status_code=409,
            detail="Not a rider"
        )

    db_ride = db.query(models.Ride).filter(
        models.Ride.id == ride_id,

    ).first()

    if not db_ride:
        raise HTTPException(
            status_code=404,
            detail="Ride not found"
        )

    db_ride.rider_id == current_user.id
    return {
        "id": ride_id,
        "status": db_ride.status,
        "driver_id": db_ride.driver_id,
        "rider_id": db_ride.rider_id
    }


@app.post("/completed")
async def complete_request(db: db_dependency, ride_id: int, current_user: models.User = Depends(get_current_active_user)):
    if current_user.role != "driver":
        raise HTTPException(
            status_code=400,
            detail="Not a driver")

    db_ride = db.query(models.Ride).filter(models.Ride.id == ride_id,

                                           ).first()

    if db_ride.status != "accepted":
        raise HTTPException(
            status_code=409,
            detail="Ride has not been accepted")

    db_ride.status = "completed"
    db_ride.driver_id = current_user.id
    db.add(db_ride)
    db.commit()
    db.refresh(db_ride)

    await manager.broadcast_to_rider({
        "type": "notificationS",
        "message": f"Ride ID: {ride_id} has been completed "
    })
    return {
        "id": ride_id,
        "status": db_ride.status,
        "driver_id": db_ride.driver_id,
        "rider_id": db_ride. rider_id}


@app.get("/get-complete-profile/{ride_id}")
def get_complete_profile(
    ride_id: int,
    db: db_dependency,
    current_user: models.User = Depends(get_current_active_user)
):
    if current_user.role != "rider":
        raise HTTPException(
            status_code=409,
            detail="Not a rider"
        )

    db_ride = db.query(models.Ride).filter(
        models.Ride.id == ride_id,
        models.Ride.rider_id == current_user.id
    ).first()

    if not db_ride:
        raise HTTPException(
            status_code=404,
            detail="Ride not found"
        )

    return {
        "id": ride_id,
        "status": db_ride.status,
        "driver_id": db_ride.driver_id,
        "rider_id": db_ride.rider_id
    }
