"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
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
function IconLock({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function IconEye({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function IconEyeOff({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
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
          <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-4 shadow-glow-lg">
            <IconUser className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-foreground mb-1.5">
            Welcome back
          </h1>
          <p className="text-sm text-secondary">
            Sign in to your RideFlow account
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col">
          {/* Username with icon */}
          <div className="form-group opacity-0 animate-slide-up delay-100">
            <label htmlFor="login-username" className="form-label">
              Username
            </label>
            <div className="relative group">
              <IconUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none transition-colors duration-300 group-focus-within:text-accent-violet-light" />
              <input
                id="login-username"
                type="text"
                className="form-input pl-10"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password with visibility toggle */}
          <div className="form-group opacity-0 animate-slide-up delay-200">
            <label htmlFor="login-password" className="form-label">
              Password
            </label>
            <div className="relative group">
              <IconLock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none transition-colors duration-300 group-focus-within:text-accent-violet-light" />
              <input
                id="login-password"
                type={showPw ? "text" : "password"}
                className="form-input pl-10 pr-10"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors duration-300"
                tabIndex={-1}
              >
                {showPw ? (
                  <IconEyeOff className="w-4 h-4" />
                ) : (
                  <IconEye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg mt-2 opacity-0 animate-slide-up delay-300"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner w-5 h-5 border-2 border-white/30 border-t-white" /> Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="text-center mt-7 text-sm text-secondary opacity-0 animate-fade-in delay-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-accent-violet-light font-semibold hover:text-accent-violet transition-colors"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
