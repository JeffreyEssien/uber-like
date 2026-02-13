"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import RideCard from "@/components/RideCard";
import LocationInput from "@/components/LocationInput";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/Toast";
import {
  acceptRide,
  completeRide,
  getAcceptProfile,
  getAllRides,
  type Ride,
  requestRide,
  submitDriverInfo,
} from "@/lib/api";
import { RideWebSocket } from "@/lib/websocket";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  ANIMATED STAT (viewport count-up)                                        */
/* ═══════════════════════════════════════════════════════════════════════════ */
function DashStat({
  icon,
  value,
  label,
  accentBar,
  accentIcon,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  accentBar: string;
  accentIcon: string;
}) {
  return (
    <div className="stat-card group">
      <div className="pulse-ring" />
      <div className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${accentBar}`} />
      <div className={`stat-icon ${accentIcon}`}>
        {icon}
      </div>
      <div className="stat-value animate-count-up">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  SVG ICONS                                                                */
/* ═══════════════════════════════════════════════════════════════════════════ */
function IconMapPin({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function IconCheck({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
function IconClock({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function IconBell({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function IconGrid({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
    </svg>
  );
}
function IconUsers({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function IconCard({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}
function IconToggle({ className = "", on = false }: { className?: string; on?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 48 28" fill="none">
      <rect x="1" y="1" width="46" height="26" rx="13" stroke="currentColor" strokeWidth={2} fill={on ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.05)"} />
      <circle cx={on ? "34" : "14"} cy="14" r="9" fill={on ? "#10b981" : "#64748b"} className="transition-all duration-300" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  PAGE ENTRY                                                               */
/* ═══════════════════════════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const { user, token } = useAuth();
  if (!user || !token) return null;

  return (
    <>
      {user.role === "rider" ? (
        <RiderDashboard token={token} username={user.username} />
      ) : (
        <DriverDashboard token={token} username={user.username} />
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  RIDER DASHBOARD                                                          */
/* ═══════════════════════════════════════════════════════════════════════════ */
function RiderDashboard({
  token,
  username,
}: {
  token: string;
  username: string;
}) {
  const { addToast } = useToast();
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [activeRide, setActiveRide] = useState<{
    id: number;
    status: string;
  } | null>(null);
  const [notifications, setNotifications] = useState<{ id: number; message: string; time: string }[]>([]);
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [riderLocation, setRiderLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [pickupCoords, setPickupCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [dropoffCoords, setDropoffCoords] = useState<{ lat: number; lng: number } | null>(null);
  const notifId = useRef(0);

  // Get current location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        setRiderLocation({ lat: latitude, lng: longitude });
        setPickupCoords({ lat: latitude, lng: longitude });
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (res.ok) {
            const data = await res.json();
            setPickup(data.display_name);
          }
        } catch (e) {
          console.error("Reverse geocode failed", e);
        }
      });
    }
  }, []);

  // WebSocket for real-time
  useEffect(() => {
    const ws = new RideWebSocket(token);
    ws.on("notification", (data) => {
      notifId.current += 1;
      const msg = data.message as string;
      setNotifications((prev) => [
        { id: notifId.current, message: msg, time: new Date().toLocaleTimeString() },
        ...prev,
      ]);
      addToast(msg, "info");
    });
    ws.on("driver_location", (data) => {
      setDriverLocation({ lat: data.lat as number, lng: data.lng as number });
    });
    ws.on("notificationS", (data) => {
      notifId.current += 1;
      const msg = data.message as string;
      setNotifications((prev) => [
        { id: notifId.current, message: msg, time: new Date().toLocaleTimeString() },
        ...prev,
      ]);
      addToast(msg, "info");
    });
    ws.connect();
    return () => ws.disconnect();
  }, [token, addToast]);

  async function handleRequest(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const result = await requestRide(
        { pickup_location: pickup, dropoff_location: dropoff },
        token,
      );
      setSuccess(`Ride #${result.ride_id} requested! Waiting for a driver...`);
      setActiveRide({ id: result.ride_id, status: result.status });
      addToast(`Ride #${result.ride_id} requested!`, "success");
      setPickup("");
      setDropoff("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to request ride";
      setError(msg);
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  }

  const checkRideStatus = useCallback(async () => {
    if (!activeRide) return;
    try {
      const data = await getAcceptProfile(activeRide.id, token);
      setActiveRide({ id: data.id, status: data.status });
    } catch {
      // Ride might not be accepted yet
    }
  }, [activeRide, token]);

  return (
    <>
      {/* Header */}
      <div className="mb-8 opacity-0 animate-slide-up">
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1.5 text-foreground">
          Hey, {username} <span className="inline-block animate-bounce">👋</span>
        </h1>
        <p className="text-base text-secondary">Where would you like to go today?</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 opacity-0 animate-slide-up delay-100">
        <DashStat
          icon={<IconMapPin className="w-5 h-5" />}
          value={activeRide ? 1 : 0}
          label="Active Rides"
          accentBar="from-accent-violet to-accent-blue"
          accentIcon="bg-accent-violet/10 text-accent-violet"
        />
        <DashStat
          icon={<IconBell className="w-5 h-5" />}
          value={notifications.length}
          label="Notifications"
          accentBar="from-accent-emerald to-cyan-400"
          accentIcon="bg-accent-emerald/10 text-accent-emerald"
        />
        <DashStat
          icon={<IconClock className="w-5 h-5" />}
          value={activeRide?.status === "accepted" ? "Matched" : activeRide ? "Pending" : "—"}
          label="Ride Status"
          accentBar="from-accent-blue to-accent-violet"
          accentIcon="bg-accent-blue/10 text-accent-blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Ride */}
        <div className="card opacity-0 animate-slide-up delay-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <IconMapPin className="w-5 h-5 text-accent-violet" />
              Request a Ride
            </h2>
          </div>

          <form onSubmit={handleRequest} className="flex flex-col">
            <LocationInput
              label="Pickup Location"
              placeholder="Enter pickup address"
              value={pickup}
              onChange={setPickup}
              onSelect={(lat, lng, addr) => {
                setPickupCoords({ lat, lng });
                setPickup(addr);
              }}
            />
            <LocationInput
              label="Dropoff Location"
              placeholder="Enter destination"
              value={dropoff}
              onChange={setDropoff}
              onSelect={(lat, lng, addr) => {
                setDropoffCoords({ lat, lng });
                setDropoff(addr);
              }}
            />
            {error && <p className="form-error">{error}</p>}
            {success && (
              <p className="text-center p-4 bg-accent-emerald/10 border border-accent-emerald/20 rounded-md text-accent-emerald font-semibold animate-fade-in">
                {success}
              </p>
            )}
            <button
              type="submit"
              className="btn btn-primary btn-full mt-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner w-5 h-5 border-2 border-white/30 border-t-white" /> Requesting...
                </>
              ) : (
                "Request Ride 🚗"
              )}
            </button>
          </form>
        </div>

        {/* Active Ride + Map */}
        <div className="card opacity-0 animate-slide-up delay-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <IconClock className="w-5 h-5 text-accent-emerald" />
              Active Ride
              {activeRide && <span className="live-dot" />}
            </h2>
            {activeRide && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={checkRideStatus}>
                Refresh
              </button>
            )}
          </div>

          {/* Map container with overlay */}
          <div className="relative h-[300px] mb-4 rounded-xl overflow-hidden border border-border">
            <Map
              driverLocation={driverLocation}
              riderLocation={riderLocation}
              pickupLocation={pickupCoords}
              dropoffLocation={dropoffCoords}
            />
            {/* Floating map overlay */}
            {activeRide && (
              <div className="absolute bottom-3 left-3 right-3 glass rounded-xl p-3 flex items-center justify-between text-sm z-[500]">
                <div>
                  <span className="text-muted text-xs uppercase tracking-widest">Ride</span>
                  <p className="text-foreground font-bold">#{activeRide.id}</p>
                </div>
                <span className={`badge badge-${activeRide.status}`}>
                  {activeRide.status}
                </span>
              </div>
            )}
          </div>

          {!activeRide && (
            <div className="text-center py-8 px-6 text-muted">
              <IconMapPin className="w-10 h-10 mx-auto mb-3 text-muted/50" />
              <p className="text-sm">No active ride. Request one to get started!</p>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="card col-span-full opacity-0 animate-slide-up delay-300">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <IconBell className="w-5 h-5 text-accent-amber" />
              Live Notifications
              <span className="live-dot" />
            </h2>
          </div>
          {notifications.length > 0 ? (
            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className="p-3.5 bg-accent-violet/5 border border-accent-violet/10 rounded-xl text-sm text-secondary animate-slide-in-left border-l-2 border-l-accent-violet/40">
                  {n.message}
                  <div className="text-xs text-muted mt-1.5">{n.time}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-6 text-muted">
              <IconBell className="w-10 h-10 mx-auto mb-3 text-muted/50" />
              <p className="text-sm">Real-time notifications will appear here</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  DRIVER DASHBOARD                                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */
function DriverDashboard({
  token,
  username,
}: {
  token: string;
  username: string;
}) {
  const { addToast } = useToast();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loadingRides, setLoadingRides] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<{ id: number; message: string; time: string }[]>([]);
  const notifId = useRef(0);
  const [isOnline, setIsOnline] = useState(true);

  // Driver info form
  const [showDriverForm, setShowDriverForm] = useState(false);
  const [driverForm, setDriverForm] = useState({
    vehicle_type: "",
    license_number: "",
    location: "",
  });
  const [driverFormLoading, setDriverFormLoading] = useState(false);
  const [driverFormSuccess, setDriverFormSuccess] = useState("");
  const [driverFormError, setDriverFormError] = useState("");

  // Ride history view
  const [viewMode, setViewMode] = useState<"active" | "history">("active");

  const fetchRides = useCallback(async () => {
    try {
      const data = await getAllRides(token);
      setRides(data);
    } catch {
      // May fail if no rides
    } finally {
      setLoadingRides(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  // WebSocket
  useEffect(() => {
    const ws = new RideWebSocket(token);
    ws.on("notification", (data) => {
      notifId.current += 1;
      const msg = data.message as string;
      setNotifications((prev) => [
        { id: notifId.current, message: msg, time: new Date().toLocaleTimeString() },
        ...prev,
      ]);
      addToast(msg, "info");
      fetchRides();
    });
    ws.connect();

    const locationInterval = setInterval(() => {
      if (navigator.geolocation && isOnline) {
        navigator.geolocation.getCurrentPosition((position) => {
          const { latitude, longitude } = position.coords;
          ws.send({ type: "location_update", lat: latitude, lng: longitude });
        });
      }
    }, 5000);

    return () => {
      clearInterval(locationInterval);
      ws.disconnect();
    };
  }, [token, fetchRides, addToast, isOnline]);

  async function handleAccept(rideId: number) {
    setActionLoading(rideId);
    try {
      await acceptRide(rideId, token);
      addToast(`Ride #${rideId} accepted!`, "success");
      await fetchRides();
    } catch {
      addToast("Failed to accept ride", "error");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleComplete(rideId: number) {
    setActionLoading(rideId);
    try {
      await completeRide(rideId, token);
      addToast(`Ride #${rideId} completed!`, "success");
      await fetchRides();
    } catch {
      addToast("Failed to complete ride", "error");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDriverInfo(e: FormEvent) {
    e.preventDefault();
    setDriverFormError("");
    setDriverFormSuccess("");
    setDriverFormLoading(true);
    try {
      await submitDriverInfo(driverForm, token);
      setDriverFormSuccess("Driver info saved successfully!");
      addToast("Driver profile updated!", "success");
      setShowDriverForm(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save";
      setDriverFormError(msg);
      addToast(msg, "error");
    } finally {
      setDriverFormLoading(false);
    }
  }

  const activeRides = rides.filter((r) => r.status === "requested" || r.status === "accepted");
  const historyRides = rides.filter((r) => r.status === "completed");

  return (
    <>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mb-1.5 text-foreground">
            Welcome, {username} <span className="inline-block">🚗</span>
          </h1>
          <p className="text-base text-secondary">
            Manage your rides and start earning today
          </p>
        </div>

        {/* Online/Offline toggle */}
        <button
          type="button"
          onClick={() => {
            setIsOnline(!isOnline);
            addToast(isOnline ? "You are now offline" : "You are now online", isOnline ? "warning" : "success");
          }}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border bg-card transition-all duration-300 hover:border-border-active"
        >
          <IconToggle className="w-12 h-7" on={isOnline} />
          <span className={`text-sm font-semibold ${isOnline ? "text-accent-emerald" : "text-muted"}`}>
            {isOnline ? "Online" : "Offline"}
          </span>
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 opacity-0 animate-slide-up delay-100">
        <DashStat
          icon={<IconGrid className="w-5 h-5" />}
          value={rides.length}
          label="Total Rides"
          accentBar="from-accent-violet to-accent-blue"
          accentIcon="bg-accent-violet/10 text-accent-violet"
        />
        <DashStat
          icon={<IconClock className="w-5 h-5" />}
          value={rides.filter((r) => r.status === "requested").length}
          label="Pending"
          accentBar="from-accent-amber to-orange-400"
          accentIcon="bg-accent-amber/10 text-accent-amber"
        />
        <DashStat
          icon={<IconUsers className="w-5 h-5" />}
          value={rides.filter((r) => r.status === "accepted").length}
          label="Accepted"
          accentBar="from-accent-blue to-cyan-400"
          accentIcon="bg-accent-blue/10 text-accent-blue"
        />
        <DashStat
          icon={<IconCheck className="w-5 h-5" />}
          value={rides.filter((r) => r.status === "completed").length}
          label="Completed"
          accentBar="from-accent-emerald to-cyan-400"
          accentIcon="bg-accent-emerald/10 text-accent-emerald"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rides — with tab toggle */}
        <div className="card col-span-full opacity-0 animate-slide-up delay-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <IconGrid className="w-5 h-5 text-accent-blue" />
              Rides
              <span className="live-dot" />
            </h2>
            <div className="flex items-center gap-2">
              {/* Tab switcher */}
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode("active")}
                  className={`px-3 py-1.5 text-xs font-semibold transition-all duration-300 ${viewMode === "active" ? "bg-accent-violet/15 text-accent-violet-light" : "text-muted hover:text-foreground"}`}
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("history")}
                  className={`px-3 py-1.5 text-xs font-semibold transition-all duration-300 ${viewMode === "history" ? "bg-accent-violet/15 text-accent-violet-light" : "text-muted hover:text-foreground"}`}
                >
                  History
                </button>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={fetchRides}
              >
                Refresh
              </button>
            </div>
          </div>

          {loadingRides ? (
            <div className="text-center py-12">
              <div className="spinner w-10 h-10 border-4 border-border border-t-accent-violet rounded-full animate-spin mx-auto" />
            </div>
          ) : (viewMode === "active" ? activeRides : historyRides).length > 0 ? (
            <div className="flex flex-col gap-3">
              {(viewMode === "active" ? activeRides : historyRides).map((ride) => (
                <RideCard
                  key={ride.id}
                  ride={ride}
                  userRole="driver"
                  onAccept={handleAccept}
                  onComplete={handleComplete}
                  loading={actionLoading === ride.id}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-6 text-muted">
              <IconGrid className="w-10 h-10 mx-auto mb-3 text-muted/50" />
              <p className="text-sm">
                {viewMode === "active"
                  ? "No active rides. They'll show up here in real-time!"
                  : "No completed rides yet."}
              </p>
            </div>
          )}
        </div>

        {/* Driver Info */}
        <div className="card opacity-0 animate-slide-up delay-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <IconCard className="w-5 h-5 text-accent-emerald" />
              Driver Profile
            </h2>
            {!showDriverForm && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowDriverForm(true)}
              >
                Update Info
              </button>
            )}
          </div>

          {driverFormSuccess && (
            <p className="text-center p-4 bg-accent-emerald/10 border border-accent-emerald/20 rounded-md text-accent-emerald font-semibold animate-fade-in mb-4">
              {driverFormSuccess}
            </p>
          )}

          {showDriverForm && (
            <form onSubmit={handleDriverInfo} className="flex flex-col">
              <div className="form-group">
                <label htmlFor="vehicle-type" className="form-label">Vehicle Type</label>
                <input
                  id="vehicle-type"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Sedan, SUV"
                  value={driverForm.vehicle_type}
                  onChange={(e) => setDriverForm((f) => ({ ...f, vehicle_type: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="license" className="form-label">License Number</label>
                <input
                  id="license"
                  type="text"
                  className="form-input"
                  placeholder="e.g. ABC-1234"
                  value={driverForm.license_number}
                  onChange={(e) => setDriverForm((f) => ({ ...f, license_number: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="location" className="form-label">Current Location</label>
                <input
                  id="location"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Downtown"
                  value={driverForm.location}
                  onChange={(e) => setDriverForm((f) => ({ ...f, location: e.target.value }))}
                  required
                />
              </div>
              {driverFormError && <p className="form-error">{driverFormError}</p>}
              <div className="flex gap-2 mt-3">
                <button type="submit" className="btn btn-primary" disabled={driverFormLoading}>
                  {driverFormLoading ? "Saving..." : "Save Info"}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowDriverForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Notifications */}
        <div className="card opacity-0 animate-slide-up delay-300">
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title">
              <IconBell className="w-5 h-5 text-accent-amber" />
              Live Notifications
              <span className="live-dot" />
            </h2>
          </div>
          {notifications.length > 0 ? (
            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className="p-3.5 bg-accent-violet/5 border border-accent-violet/10 rounded-xl text-sm text-secondary animate-slide-in-left border-l-2 border-l-accent-violet/40">
                  {n.message}
                  <div className="text-xs text-muted mt-1.5">{n.time}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-6 text-muted">
              <IconBell className="w-10 h-10 mx-auto mb-3 text-muted/50" />
              <p className="text-sm">Ride requests will appear here in real-time</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
