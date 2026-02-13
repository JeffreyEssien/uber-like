from sqlalchemy import Boolean, Column, Integer, String, ForeignKey, Float
from database import Base


class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, index=True)
    # nullable-it cannot be empty
    username = Column(String(256), nullable=False)
    email = Column(String(50), unique=True, nullable=False)
    phone = Column(String(20), nullable=False)
    role = Column(String(20), nullable=False)
    password_hash = Column(String(200), nullable=False)
    is_active = Column(Boolean, default=True)


class Driver(Base):
    __tablename__ = 'drivers'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    vehicle_type = Column(String(50))
    license_number = Column(String(20))
    online = Column(Boolean, default=True)
    location = Column(String(100))
    latitude = Column(Float)
    longitude = Column(Float)


class Ride(Base):
    __tablename__ = 'rides'

    id = Column(Integer, primary_key=True, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"))
    rider_id = Column(Integer, ForeignKey("users.id"))
    pickup_location = Column(String(100), nullable=False)
    dropoff_location = Column(String(100), nullable=False)
    status = Column(String(200))
