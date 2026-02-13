"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import ParticleBackground from "@/components/ParticleBackground";

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  HOOKS                                                                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

/** Intersection-based scroll reveal */
function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("revealed");
          observer.unobserve(el);
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return ref;
}

/** Navbar scroll shrink */
function useScrolled(offset = 40) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > offset);
    window.addEventListener("scroll", handler, { passive: true });
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, [offset]);
  return scrolled;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  SVG ICONS                                                                */
/* ═══════════════════════════════════════════════════════════════════════════ */

function IconZap({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}
function IconMapPin({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function IconShield({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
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
function IconGlobe({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
function IconRoute({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" />
    </svg>
  );
}
function IconRadar({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M19.07 4.93A10 10 0 0 0 6.99 3.34" /><path d="M4 6h.01" /><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35" /><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67" /><path d="M12 18h.01" /><path d="M17.99 11.66A6 6 0 0 1 15.77 16.67" /><circle cx="12" cy="12" r="2" /><path d="m13.41 10.59 5.66-5.66" />
    </svg>
  );
}
function IconArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
function IconStar({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}
function IconMenu({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}
function IconX({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  ANIMATED COUNTER                                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const counted = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const duration = 2000;
          const steps = 60;
          const increment = target / steps;
          let current = 0;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              setCount(target);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  3D TILT FEATURE CARD                                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */

function FeatureCard({
  icon,
  title,
  description,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
  }, []);

  const handleLeave = useCallback(() => {
    const card = cardRef.current;
    if (card) card.style.transform = "perspective(600px) rotateX(0) rotateY(0) translateZ(0)";
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group tilt-card card p-7 text-center ${delay}`}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
    >
      <div className="tilt-shine" />
      <div className="w-14 h-14 rounded-2xl bg-accent-violet/10 border border-accent-violet/15 flex items-center justify-center mx-auto mb-5 text-accent-violet-light transition-all duration-500 group-hover:bg-accent-violet/20 group-hover:scale-110 group-hover:shadow-glow">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-secondary leading-relaxed">{description}</p>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  STEP CARD                                                                */
/* ═══════════════════════════════════════════════════════════════════════════ */

function StepCard({
  number,
  icon,
  title,
  description,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="relative flex flex-col items-center text-center">
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-white shadow-glow z-10">
        {number}
      </div>
      <div className="glass p-8 pt-10 rounded-2xl w-full transition-all duration-500 hover:shadow-glow hover:-translate-y-1">
        <div className="w-12 h-12 rounded-xl bg-accent-emerald/10 border border-accent-emerald/15 flex items-center justify-center mx-auto mb-4 text-accent-emerald-light">
          {icon}
        </div>
        <h3 className="text-base font-bold text-foreground mb-2">{title}</h3>
        <p className="text-sm text-secondary leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  STAT CARD                                                                */
/* ═══════════════════════════════════════════════════════════════════════════ */

function StatCard({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  return (
    <div className="text-center">
      <div className="text-4xl md:text-3xl font-black text-foreground mb-1">
        <AnimatedCounter target={value} suffix={suffix} />
      </div>
      <div className="text-xs text-muted uppercase tracking-[0.15em] font-semibold">{label}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  TESTIMONIAL CARD                                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */

function TestimonialCard({
  quote,
  name,
  role,
  initials,
}: {
  quote: string;
  name: string;
  role: string;
  initials: string;
}) {
  return (
    <div className="testimonial-card">
      <div className="stars">
        {[...Array(5)].map((_, i) => (
          <IconStar key={i} className="star" />
        ))}
      </div>
      <p className="quote">&ldquo;{quote}&rdquo;</p>
      <div className="author">
        <div className="avatar">{initials}</div>
        <div>
          <div className="author-name">{name}</div>
          <div className="author-role">{role}</div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  MARQUEE                                                                  */
/* ═══════════════════════════════════════════════════════════════════════════ */

const marqueeItems = [
  "Real-Time GPS",
  "WebSocket",
  "End-to-End Encrypted",
  "OSRM Routing",
  "JWT Auth",
  "Role-Based Access",
  "Live Tracking",
  "Geocoding",
  "FastAPI",
  "Next.js",
  "TypeScript",
  "Leaflet Maps",
];

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  PAGE                                                                     */
/* ═══════════════════════════════════════════════════════════════════════════ */

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const scrolled = useScrolled(40);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Scroll reveal refs
  const featuresRef = useReveal();
  const howRef = useReveal();
  const marqueeRef = useReveal(0.1);
  const statsRef = useReveal();
  const testimonialsRef = useReveal();
  const ctaRef = useReveal();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <nav className={`navbar-landing ${scrolled ? "scrolled" : ""}`}>
        <div className="flex items-center gap-2.5 group">
          <IconZap className="w-6 h-6 text-accent-violet transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
          <span className="text-2xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-primary">
            RideFlow
          </span>
        </div>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-3">
          <Link href="/login" className="btn btn-secondary btn-sm">
            Sign In
          </Link>
          <Link href="/register" className="btn btn-primary btn-sm">
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="flex sm:hidden p-2 text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <IconX className="w-6 h-6" /> : <IconMenu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu ${mobileOpen ? "open" : ""}`}>
        <Link href="/login" className="btn btn-secondary btn-full" onClick={() => setMobileOpen(false)}>
          Sign In
        </Link>
        <Link href="/register" className="btn btn-primary btn-full" onClick={() => setMobileOpen(false)}>
          Get Started
        </Link>
      </div>

      {/* ── HERO SECTION ───────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-20 bg-gradient-hero">
        <ParticleBackground />

        {/* Badge */}
        <div className="inline-flex items-center gap-2.5 px-5 py-2 glass rounded-full text-sm font-medium text-accent-violet-light mb-10 opacity-0 animate-fade-in relative z-10">
          <span className="live-dot" />
          Real-time ride matching
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl xl:text-8xl font-black leading-[0.95] tracking-tighter text-foreground mb-7 opacity-0 animate-slide-up delay-100 relative z-10">
          Your ride,
          <br />
          <span className="text-transparent bg-clip-text bg-[length:300%_300%] animate-gradient-shift" style={{ backgroundImage: "linear-gradient(135deg, #8b5cf6, #3b82f6, #06b6d4, #8b5cf6)" }}>
            your way.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base md:text-lg text-secondary max-w-lg leading-relaxed mb-8 sm:mb-12 opacity-0 animate-slide-up delay-200 relative z-10 px-2">
          The next-generation ride platform. Request rides, track drivers live
          on the map, and arrive at your destination — all in real-time.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 mb-12 sm:mb-16 opacity-0 animate-slide-up delay-300 relative z-10 w-full max-w-xs sm:max-w-none sm:w-auto px-4 sm:px-0">
          <Link href="/register" className="btn btn-primary btn-lg group">
            Start Riding
            <IconArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link href="/register?role=driver" className="btn btn-secondary btn-lg">
            Become a Driver
          </Link>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted/40 opacity-0 animate-fade-in delay-700 z-10">
          <span className="text-xs uppercase tracking-[0.2em]">Scroll</span>
          <div className="w-5 h-8 rounded-full border-2 border-muted/20 flex items-start justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-accent-violet animate-bounce" />
          </div>
        </div>
      </section>

      {/* ── MARQUEE STRIP ──────────────────────────────────────────────────── */}
      <section ref={marqueeRef} className="reveal relative py-6 overflow-hidden border-y border-border/50 bg-background/80">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={`${item}-${i}`} className="marquee-item">
              <span className="marquee-dot" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* ── FEATURES SECTION ──────────────────────────────────────────────── */}
      <section ref={featuresRef} className="reveal relative py-28 px-6 bg-background">
        <div className="absolute inset-0 dot-grid opacity-15 pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Section header */}
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em] text-accent-violet-light bg-accent-violet/8 border border-accent-violet/10 mb-5">
              Platform Features
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-foreground mb-4">
              Built for the{" "}
              <span className="text-transparent bg-clip-text bg-gradient-primary">
                future
              </span>
            </h2>
            <p className="text-secondary max-w-md mx-auto">
              Everything you need for a seamless, safe, and intelligent ride experience.
            </p>
          </div>

          {/* Feature grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <FeatureCard
              icon={<IconRadar className="w-6 h-6" />}
              title="Live GPS Tracking"
              description="Watch your driver approach in real-time with sub-second WebSocket location updates on an interactive map."
              delay="td-100"
            />
            <FeatureCard
              icon={<IconShield className="w-6 h-6" />}
              title="Bank-Grade Security"
              description="JWT-based authentication with role-based access control. Your data stays encrypted and protected."
              delay="td-200"
            />
            <FeatureCard
              icon={<IconRoute className="w-6 h-6" />}
              title="Smart Routing"
              description="OSRM-powered route visualization with real polyline paths. See the exact route between pickup and dropoff."
              delay="td-300"
            />
            <FeatureCard
              icon={<IconClock className="w-6 h-6" />}
              title="Instant Matching"
              description="Get matched with available drivers instantly. Real-time notifications keep you updated every step of the way."
              delay="td-400"
            />
            <FeatureCard
              icon={<IconGlobe className="w-6 h-6" />}
              title="Address Autocomplete"
              description="Search any address with Nominatim-powered geocoding. Just start typing and pick from intelligent suggestions."
              delay="td-500"
            />
            <FeatureCard
              icon={<IconMapPin className="w-6 h-6" />}
              title="Auto-Detect Location"
              description="Your current location is automatically detected and reverse-geocoded to fill in the pickup address for you."
              delay="td-600"
            />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
      <section ref={howRef} className="reveal relative py-28 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-[#0d0f1a] to-background" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full blur-[200px] bg-accent-violet/5 pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em] text-accent-emerald-light bg-accent-emerald/8 border border-accent-emerald/10 mb-5">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-foreground mb-4">
              Three steps to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-success">
                get moving
              </span>
            </h2>
          </div>

          {/* Steps with connector */}
          <div className="relative">
            {/* SVG connector line (visible on desktop) */}
            <svg className="absolute top-24 left-0 right-0 h-1 w-full hidden lg:block pointer-events-none z-0" preserveAspectRatio="none">
              <defs>
                <linearGradient id="connGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                  <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.3" />
                </linearGradient>
              </defs>
              <line x1="16%" y1="50%" x2="84%" y2="50%" stroke="url(#connGrad)" strokeWidth="2" strokeDasharray="8 6" className="animate-pulse opacity-60" />
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 relative z-10">
              <StepCard
                number="1"
                icon={<IconMapPin className="w-6 h-6" />}
                title="Set Your Route"
                description="Enter your pickup and destination. We auto-detect your location or search any address globally."
              />
              <StepCard
                number="2"
                icon={<IconRadar className="w-6 h-6" />}
                title="Get Matched"
                description="A nearby driver accepts your ride instantly. Track their approach live on the map in real-time."
              />
              <StepCard
                number="3"
                icon={<IconZap className="w-5 h-5" />}
                title="Ride & Arrive"
                description="Enjoy the ride with live route tracking. Get notified when complete — it's that simple."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────────────────── */}
      <section ref={testimonialsRef} className="reveal relative py-28 px-6 bg-background">
        <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.2em] text-accent-cyan bg-accent-cyan/8 border border-accent-cyan/10 mb-5">
              Testimonials
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-foreground mb-4">
              Loved by{" "}
              <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, #06b6d4, #3b82f6)" }}>
                riders & drivers
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <TestimonialCard
              quote="The real-time tracking is incredible. I can see exactly where my driver is at all times. The UI feels like something from 2030."
              name="Sarah K."
              role="Daily Rider"
              initials="SK"
            />
            <TestimonialCard
              quote="As a driver, the instant matching and live route display make my job so much easier. Switching from other platforms was a no-brainer."
              name="Marcus T."
              role="Full-time Driver"
              initials="MT"
            />
            <TestimonialCard
              quote="Finally a ride platform that takes security seriously. JWT auth, encrypted connections, and a gorgeous dark interface. Highly recommended."
              name="Priya L."
              role="Tech Professional"
              initials="PL"
            />
          </div>
        </div>
      </section>

      {/* ── STATS SECTION ─────────────────────────────────────────────────── */}
      <section ref={statsRef} className="reveal relative py-20 px-6 bg-background">
        <div className="max-w-4xl mx-auto">
          <div className="glass rounded-3xl px-10 py-12 gradient-border">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
              <StatCard value={99} suffix="%" label="Uptime" />
              <StatCard value={500} suffix="ms" label="Avg Match Time" />
              <StatCard value={256} suffix="-bit" label="Encryption" />
              <StatCard value={24} suffix="/7" label="Availability" />
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────────────────── */}
      <section ref={ctaRef} className="reveal relative py-28 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-0 dot-grid opacity-10 pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-[200px] bg-accent-violet/8 pointer-events-none" />

        <div className="max-w-2xl mx-auto text-center relative z-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-foreground mb-5">
            Ready to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-primary">
              ride?
            </span>
          </h2>
          <p className="text-secondary mb-10">
            Join RideFlow today and experience the future of ride-hailing.
            Whether you want to ride or earn — we&apos;ve got you covered.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 w-full max-w-xs sm:max-w-none sm:w-auto mx-auto px-4 sm:px-0">
            <Link href="/register" className="btn btn-primary btn-lg group">
              Create Free Account
              <IconArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="/login" className="btn btn-secondary btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-8 px-6 bg-background">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <IconZap className="w-4 h-4 text-accent-violet" />
            <span className="text-sm font-bold text-foreground">RideFlow</span>
          </div>
          <p className="text-xs text-muted">
            Built with Next.js, TypeScript & FastAPI &middot; &copy; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
