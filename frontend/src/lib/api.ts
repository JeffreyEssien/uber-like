// ─── Types ───────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: "rider" | "driver";
  is_active: boolean;
}

export interface Driver {
  id: number;
  user_id: number;
  vehicle_type: string;
  license_number: string;
  online: boolean;
  location: string;
}

export interface Ride {
  id: number;
  driver_id: number | null;
  rider_id: number;
  pickup_location: string;
  dropoff_location: string;
  status: "requested" | "accepted" | "completed";
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface CreateUserPayload {
  username: string;
  email: string;
  phone: string;
  role: "rider" | "driver";
  password: string;
}

export interface CreateRidePayload {
  pickup_location: string;
  dropoff_location: string;
}

export interface DriverInfoPayload {
  vehicle_type: string;
  license_number: string;
  location: string;
}

export interface VerifyTokenResponse {
  valid: boolean;
  user: { id: number; username: string; email: string };
}

export interface RideActionResponse {
  id: number;
  status: string;
  driver_id: number | null;
  rider_id: number;
}

// ─── Config ──────────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// ─── Fetch Helper ────────────────────────────────────────────────────────────

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Only set Content-Type for JSON bodies (not FormData)
  if (options.body && !(options.body instanceof URLSearchParams)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(body.detail ?? "Request failed", res.status);
  }

  return res.json() as Promise<T>;
}

// ─── Auth Endpoints ──────────────────────────────────────────────────────────

export async function registerUser(
  payload: CreateUserPayload,
): Promise<Omit<User, "id" | "is_active">> {
  return apiFetch("/create-user", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(
  username: string,
  password: string,
): Promise<Token> {
  const body = new URLSearchParams({ username, password });
  return apiFetch("/token", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
}

export async function verifyToken(token: string): Promise<VerifyTokenResponse> {
  return apiFetch("/verify_token", {}, token);
}

export async function getProfile(token: string): Promise<User> {
  return apiFetch("/profile", {}, token);
}

// ─── Driver Endpoints ────────────────────────────────────────────────────────

export async function submitDriverInfo(
  payload: DriverInfoPayload,
  token: string,
): Promise<Driver> {
  return apiFetch(
    "/driver-info",
    { method: "POST", body: JSON.stringify(payload) },
    token,
  );
}

// ─── Ride Endpoints ──────────────────────────────────────────────────────────

export async function requestRide(
  payload: CreateRidePayload,
  token: string,
): Promise<{ ride_id: number; status: string }> {
  return apiFetch(
    "/request-ride",
    { method: "POST", body: JSON.stringify(payload) },
    token,
  );
}

export async function getAllRides(token: string): Promise<Ride[]> {
  return apiFetch("/get-all-ride", {}, token);
}

export async function acceptRide(
  rideId: number,
  token: string,
): Promise<RideActionResponse> {
  return apiFetch(
    `/accept-request?ride_id=${rideId}`,
    { method: "POST" },
    token,
  );
}

export async function completeRide(
  rideId: number,
  token: string,
): Promise<RideActionResponse> {
  return apiFetch(`/completed?ride_id=${rideId}`, { method: "POST" }, token);
}

export async function getAcceptProfile(
  rideId: number,
  token: string,
): Promise<RideActionResponse> {
  return apiFetch(`/get-accept-profile?ride_id=${rideId}`, {}, token);
}

export async function getCompleteProfile(
  rideId: number,
  token: string,
): Promise<RideActionResponse> {
  return apiFetch(`/get-complete-profile/${rideId}`, {}, token);
}
