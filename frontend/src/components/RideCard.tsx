"use client";

import { useCallback, useRef } from "react";
import type { Ride } from "@/lib/api";
import StatusBadge from "./StatusBadge";

interface RideCardProps {
  ride: Ride;
  userRole: "rider" | "driver";
  onAccept?: (rideId: number) => void;
  onComplete?: (rideId: number) => void;
  loading?: boolean;
}

const statusAccent: Record<string, string> = {
  requested: "from-accent-amber/40 to-accent-amber/0",
  accepted: "from-accent-blue/40 to-accent-blue/0",
  completed: "from-accent-emerald/40 to-accent-emerald/0",
};

export default function RideCard({
  ride,
  userRole,
  onAccept,
  onComplete,
  loading,
}: RideCardProps) {
  const accent = statusAccent[ride.status] ?? "from-muted/30 to-muted/0";
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4;
    const rotateY = ((x - centerX) / centerX) * 4;
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(5px)`;
  }, []);

  const handleLeave = useCallback(() => {
    const card = cardRef.current;
    if (card) card.style.transform = "perspective(800px) rotateX(0) rotateY(0) translateZ(0)";
  }, []);

  return (
    <div
      ref={cardRef}
      className="group relative tilt-card bg-card border border-border rounded-2xl p-5 backdrop-blur-xl animate-fade-in hover:border-border-active hover:shadow-glow overflow-hidden"
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
    >
      <div className="tilt-shine" />

      {/* Status-colored gradient accent bar (left) */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl bg-gradient-to-b ${accent} transition-all duration-500 group-hover:w-1.5`} />

      <div className="flex items-center justify-between mb-4 pl-3">
        <span className="text-base font-bold text-foreground">
          Ride #{ride.id}
        </span>
        <StatusBadge status={ride.status} />
      </div>

      {/* Route indicator */}
      <div className="flex flex-col relative mb-4 pl-3">
        <div className="flex items-start gap-3 py-1">
          <div className="relative">
            <span className="w-3 h-3 rounded-full mt-1 shrink-0 bg-accent-emerald block" />
            <span className="absolute inset-0 w-3 h-3 rounded-full bg-accent-emerald/40 animate-pulse-dot" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-muted uppercase tracking-[0.12em] font-semibold">
              Pickup
            </span>
            <span className="text-sm text-foreground font-medium">
              {ride.pickup_location}
            </span>
          </div>
        </div>

        {/* Animated dashed route line */}
        <div className="flex items-center gap-0.5 ml-[5px] my-0.5">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="w-0.5 h-1.5 rounded-full bg-border animate-route-pulse"
              style={{ animationDelay: `${i * 200}ms` }}
            />
          ))}
        </div>

        <div className="flex items-start gap-3 py-1">
          <span className="w-3 h-3 rounded-full mt-1 shrink-0 bg-accent-red block" />
          <div className="flex flex-col">
            <span className="text-[10px] text-muted uppercase tracking-[0.12em] font-semibold">
              Dropoff
            </span>
            <span className="text-sm text-foreground font-medium">
              {ride.dropoff_location}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      {userRole === "driver" && (
        <div className="flex gap-2 pt-3 pl-3 border-t border-border">
          {ride.status === "requested" && onAccept && (
            <button
              type="button"
              className="btn btn-success btn-sm flex-1"
              onClick={() => onAccept(ride.id)}
              disabled={loading}
            >
              {loading ? "Accepting..." : "Accept Ride"}
            </button>
          )}
          {ride.status === "accepted" && onComplete && (
            <button
              type="button"
              className="btn btn-primary btn-sm flex-1"
              onClick={() => onComplete(ride.id)}
              disabled={loading}
            >
              {loading ? "Completing..." : "Complete Ride"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
