"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

/* ── Icons ──────────────────────────────────────────────────────────────── */
function IconDashboard({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
        </svg>
    );
}
function IconCar({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" />
            <circle cx="6.5" cy="16.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" />
        </svg>
    );
}
function IconSettings({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    );
}
function IconHelp({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    );
}
function IconZap({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
    );
}
function IconChevron({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
        </svg>
    );
}

const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: IconDashboard },
    { href: "/dashboard", label: "My Rides", icon: IconCar },
    { href: "/dashboard", label: "Settings", icon: IconSettings },
    { href: "/dashboard", label: "Help", icon: IconHelp },
];

interface SidebarProps {
    mobileOpen?: boolean;
    onCloseMobile?: () => void;
}

export default function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <>
            {/* Mobile backdrop overlay */}
            <div
                className={`sidebar-backdrop ${mobileOpen ? "visible" : ""}`}
                onClick={onCloseMobile}
            />

            <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
                {/* Logo */}
                <div className="flex items-center gap-2.5 px-5 py-5 shrink-0">
                    <IconZap className="w-6 h-6 text-accent-violet shrink-0" />
                    {!collapsed && (
                        <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-primary sidebar-label">
                            RideFlow
                        </span>
                    )}
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent mx-4 mb-2" />

                {/* Nav links */}
                <nav className="flex-1 flex flex-col py-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href && item.label === "Dashboard";
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`sidebar-link ${isActive ? "active" : ""}`}
                                onClick={onCloseMobile}
                            >
                                <item.icon className="sidebar-icon" />
                                {!collapsed && <span className="sidebar-label">{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Collapse toggle — desktop only */}
                <div className="px-3 py-4 border-t border-border/50 hidden md:block">
                    <button
                        type="button"
                        onClick={() => setCollapsed(!collapsed)}
                        className="sidebar-link w-full justify-center"
                    >
                        <IconChevron
                            className={`sidebar-icon transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
                        />
                        {!collapsed && <span className="sidebar-label">Collapse</span>}
                    </button>
                </div>
            </aside>

            {/* Spacer div to push content — desktop only */}
            <div
                className="shrink-0 transition-all duration-300 hidden md:block"
                style={{ width: collapsed ? "var(--sidebar-collapsed)" : "var(--sidebar-width)" }}
            />
        </>
    );
}
