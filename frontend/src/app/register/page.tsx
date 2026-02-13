"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ParticleBackground from "@/components/ParticleBackground";

/* ── Inline SVG icons ─────────────────────────────────────────────────────── */
function IconUser({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function IconMail({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}
function IconPhone({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function IconLock({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole =
    searchParams.get("role") === "driver" ? "driver" : "rider";

  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    role: defaultRole as "rider" | "driver",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-gradient-hero">
      <ParticleBackground />

      <Link
        href="/"
        className="absolute top-6 left-6 text-muted text-sm transition-all duration-300 hover:text-foreground hover:-translate-x-0.5 z-10 flex items-center gap-1.5"
      >
        <span className="text-lg">←</span> Back to home
      </Link>

      <div className="w-full max-w-md glass gradient-border rounded-3xl p-6 sm:p-8 md:p-10 opacity-0 animate-scale-in relative z-10">
        {/* Header */}
        <div className="text-center mb-9">
          <div className="w-14 h-14 rounded-2xl bg-gradient-success flex items-center justify-center mx-auto mb-4 shadow-glow-emerald">
            <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="22" y1="11" x2="16" y2="11" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1.5">
            Create account
          </h1>
          <p className="text-sm text-secondary">
            Join RideFlow as a rider or driver
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="form-group opacity-0 animate-slide-up delay-100">
            <label htmlFor="reg-username" className="form-label">Username</label>
            <div className="relative">
              <IconUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input id="reg-username" type="text" className="form-input pl-10" placeholder="Choose a username" value={form.username} onChange={(e) => update("username", e.target.value)} required />
            </div>
          </div>

          <div className="form-group opacity-0 animate-slide-up delay-200">
            <label htmlFor="reg-email" className="form-label">Email</label>
            <div className="relative">
              <IconMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input id="reg-email" type="email" className="form-input pl-10" placeholder="you@example.com" value={form.email} onChange={(e) => update("email", e.target.value)} required />
            </div>
          </div>

          <div className="form-group opacity-0 animate-slide-up delay-300">
            <label htmlFor="reg-phone" className="form-label">Phone Number</label>
            <div className="relative">
              <IconPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input id="reg-phone" type="tel" className="form-input pl-10" placeholder="+1 234 567 8900" value={form.phone} onChange={(e) => update("phone", e.target.value)} required />
            </div>
          </div>

          <div className="form-group opacity-0 animate-slide-up delay-400">
            <label htmlFor="reg-role" className="form-label">I want to</label>
            <select id="reg-role" className="form-select" value={form.role} onChange={(e) => update("role", e.target.value)}>
              <option value="rider">🚗 Ride — Find a driver</option>
              <option value="driver">🚙 Drive — Earn money</option>
            </select>
          </div>

          <div className="form-group opacity-0 animate-slide-up delay-500">
            <label htmlFor="reg-password" className="form-label">Password</label>
            <div className="relative">
              <IconLock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input id="reg-password" type="password" className="form-input pl-10" placeholder="Create a password" value={form.password} onChange={(e) => update("password", e.target.value)} required minLength={6} />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-full btn-lg mt-2 opacity-0 animate-slide-up delay-600" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner w-5 h-5 border-2 border-white/30 border-t-white" /> Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-center mt-7 text-sm text-secondary opacity-0 animate-fade-in delay-700">
          Already have an account?{" "}
          <Link href="/login" className="text-accent-violet-light font-semibold hover:text-accent-violet transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
