"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

interface Command {
    id: string;
    label: string;
    icon: React.ReactNode;
    shortcut?: string;
    action: () => void;
}

function IconSearch({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
    );
}
function IconHome({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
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
function IconLogout({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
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

export default function CommandPalette({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const router = useRouter();
    const { logout } = useAuth();
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const commands: Command[] = [
        {
            id: "dashboard",
            label: "Go to Dashboard",
            icon: <IconHome className="cmd-icon" />,
            action: () => { router.push("/dashboard"); onClose(); },
        },
        {
            id: "request-ride",
            label: "Request a Ride",
            icon: <IconCar className="cmd-icon" />,
            action: () => { router.push("/dashboard"); onClose(); },
        },
        {
            id: "settings",
            label: "Settings",
            icon: <IconSettings className="cmd-icon" />,
            action: () => { onClose(); },
        },
        {
            id: "logout",
            label: "Sign Out",
            icon: <IconLogout className="cmd-icon" />,
            shortcut: "⇧⌘Q",
            action: () => { logout(); onClose(); },
        },
    ];

    const filtered = query
        ? commands.filter((c) =>
            c.label.toLowerCase().includes(query.toLowerCase())
        )
        : commands;

    useEffect(() => {
        if (open) {
            setQuery("");
            setActiveIndex(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [open]);

    const handleKey = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) => (i + 1) % filtered.length);
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
            } else if (e.key === "Enter" && filtered[activeIndex]) {
                e.preventDefault();
                filtered[activeIndex].action();
            } else if (e.key === "Escape") {
                onClose();
            }
        },
        [filtered, activeIndex, onClose]
    );

    if (!open) return null;

    return (
        <div className="cmd-overlay" onClick={onClose}>
            <div
                className="cmd-panel"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={handleKey}
            >
                <div className="relative flex items-center">
                    <IconSearch className="absolute left-4 w-5 h-5 text-muted" />
                    <input
                        ref={inputRef}
                        type="text"
                        className="cmd-input pl-12"
                        placeholder="Type a command or search..."
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActiveIndex(0);
                        }}
                    />
                    <kbd className="absolute right-4 text-[10px] font-mono text-muted/50 px-1.5 py-0.5 rounded border border-border bg-background/50">
                        ESC
                    </kbd>
                </div>

                <div className="py-2 max-h-[300px] overflow-y-auto">
                    {filtered.length > 0 ? (
                        filtered.map((cmd, i) => (
                            <button
                                key={cmd.id}
                                type="button"
                                className={`cmd-item w-full text-left ${i === activeIndex ? "active" : ""}`}
                                onClick={cmd.action}
                                onMouseEnter={() => setActiveIndex(i)}
                            >
                                {cmd.icon}
                                <span>{cmd.label}</span>
                                {cmd.shortcut && (
                                    <span className="cmd-shortcut">{cmd.shortcut}</span>
                                )}
                            </button>
                        ))
                    ) : (
                        <p className="text-center text-muted text-sm py-8">
                            No results found
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
