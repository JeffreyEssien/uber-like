"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

/* ── Types ─────────────────────────────────────────────────────────────── */
export type ToastType = "success" | "info" | "warning" | "error";

interface Toast {
    id: number;
    message: string;
    type: ToastType;
    dismissing?: boolean;
}

interface ToastContextValue {
    addToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
    addToast: () => { },
});

export function useToast() {
    return useContext(ToastContext);
}

/* ── Icons ──────────────────────────────────────────────────────────────── */
function IconCheck({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    );
}
function IconInfo({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
    );
}
function IconAlert({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    );
}
function IconX({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
        </svg>
    );
}

const iconMap: Record<ToastType, (props: { className?: string }) => ReactNode> = {
    success: IconCheck,
    info: IconInfo,
    warning: IconAlert,
    error: IconX,
};

/* ── Provider ──────────────────────────────────────────────────────────── */
let toastId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = useCallback((message: string, type: ToastType = "info") => {
        toastId += 1;
        const id = toastId;
        setToasts((prev) => [...prev, { id, message, type }]);

        // Auto-dismiss after 4s
        setTimeout(() => {
            setToasts((prev) =>
                prev.map((t) => (t.id === id ? { ...t, dismissing: true } : t))
            );
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
            }, 300);
        }, 4000);
    }, []);

    const dismiss = useCallback((id: number) => {
        setToasts((prev) =>
            prev.map((t) => (t.id === id ? { ...t, dismissing: true } : t))
        );
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 300);
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            {toasts.length > 0 && (
                <div className="toast-container">
                    {toasts.map((t) => {
                        const Icon = iconMap[t.type];
                        return (
                            <div
                                key={t.id}
                                className={`toast toast-${t.type} ${t.dismissing ? "dismissing" : ""}`}
                            >
                                <Icon className="toast-icon" />
                                <span className="flex-1">{t.message}</span>
                                <button
                                    type="button"
                                    onClick={() => dismiss(t.id)}
                                    className="text-muted hover:text-foreground transition-colors ml-2 shrink-0"
                                >
                                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </ToastContext.Provider>
    );
}
