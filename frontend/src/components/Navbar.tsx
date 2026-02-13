"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

function IconZap({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
function IconSearch({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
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

export default function Navbar({ onOpenCmd }: { onOpenCmd?: () => void }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <nav className="flex items-center justify-between px-8 py-3 bg-card/40 border-b border-border backdrop-blur-xl sticky top-0 z-[100] sm:px-4 sm:py-2.5">
      {/* Bottom glow line */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-violet/30 to-transparent" />

      {/* Left: Logo (mobile only since sidebar has it on desktop) */}
      <Link href="/dashboard" className="flex items-center gap-2 no-underline group md:flex">
        <IconZap className="w-5 h-5 text-accent-violet transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12 hidden md:block" />
        <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-primary hidden md:block">
          RideFlow
        </span>
      </Link>

      {/* Center: Command palette trigger */}
      <button
        type="button"
        onClick={onOpenCmd}
        className="flex items-center gap-3 px-4 py-2 rounded-xl border border-border bg-background/40 text-muted text-sm transition-all duration-300 hover:border-border-active hover:text-secondary cursor-pointer max-w-sm flex-1 mx-6 md:mx-2"
      >
        <IconSearch className="w-4 h-4 shrink-0" />
        <span className="truncate md:hidden">Search commands...</span>
        <kbd className="ml-auto text-[10px] font-mono text-muted/50 px-1.5 py-0.5 rounded border border-border bg-background/50 md:hidden">
          ⌘K
        </kbd>
      </button>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <button
          type="button"
          className="relative p-2 rounded-xl text-muted hover:text-foreground hover:bg-card transition-all duration-300"
        >
          <IconBell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent-emerald animate-pulse-dot" />
        </button>

        {/* User info */}
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center text-white text-xs font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col sm:hidden">
            <span className="text-sm font-semibold text-foreground leading-tight">
              {user.username}
            </span>
            <span className="text-[10px] text-muted uppercase tracking-wider">
              {user.role}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="btn btn-secondary btn-sm"
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
}
