"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import CommandPalette from "@/components/CommandPalette";
import { ToastProvider } from "@/components/Toast";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  // Global shortcut: Cmd/Ctrl + K
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-muted text-sm bg-background">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-border border-t-accent-violet rounded-full animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full blur-lg bg-accent-violet/10 animate-pulse" />
        </div>
        <p className="animate-fade-in">Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <ToastProvider>
      <div className="min-h-screen flex bg-background relative">
        {/* Subtle dot grid background */}
        <div className="fixed inset-0 dot-grid opacity-20 pointer-events-none" />
        {/* Ambient glow */}
        <div className="fixed top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] bg-accent-violet/5 pointer-events-none" />
        <div className="fixed bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[150px] bg-accent-blue/3 pointer-events-none" />

        {/* Sidebar */}
        <Sidebar
          mobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-h-screen relative z-10 w-0">
          <Navbar
            onOpenCmd={() => setCmdOpen(true)}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />
          <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 md:p-8">
            {children}
          </main>
        </div>

        {/* Command Palette */}
        <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      </div>
    </ToastProvider>
  );
}
