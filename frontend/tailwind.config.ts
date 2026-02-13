import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
            },
            colors: {
                background: "var(--bg-primary)",
                foreground: "var(--text-primary)",
                secondary: "var(--text-secondary)",
                card: "var(--bg-card)",
                "card-hover": "var(--bg-card-hover)",
                input: "var(--bg-glass)",
                border: "var(--border-color)",
                "border-active": "var(--border-active)",
                muted: "var(--text-muted)",
                accent: {
                    violet: "var(--accent-violet)",
                    "violet-light": "var(--accent-violet-light)",
                    emerald: "var(--accent-emerald)",
                    "emerald-light": "var(--accent-emerald-light)",
                    amber: "var(--accent-amber)",
                    red: "var(--accent-red)",
                    blue: "var(--accent-blue)",
                    cyan: "var(--accent-cyan)",
                },
            },
            borderRadius: {
                lg: "var(--radius-lg)",
                md: "var(--radius-md)",
                sm: "var(--radius-sm)",
                xl: "var(--radius-xl)",
            },
            boxShadow: {
                glow: "var(--shadow-glow)",
                "glow-lg": "0 0 60px rgba(124, 58, 237, 0.25)",
                "glow-emerald": "0 0 40px rgba(16, 185, 129, 0.2)",
                "glow-amber": "0 0 40px rgba(245, 158, 11, 0.2)",
                "glow-blue": "0 0 40px rgba(59, 130, 246, 0.2)",
                "glow-cyan": "0 0 40px rgba(6, 182, 212, 0.2)",
            },
            backgroundImage: {
                "gradient-primary": "var(--gradient-primary)",
                "gradient-success": "var(--gradient-success)",
                "gradient-hero": "var(--gradient-hero)",
                "gradient-mesh":
                    "radial-gradient(at 20% 80%, rgba(124, 58, 237, 0.12) 0%, transparent 50%), radial-gradient(at 80% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(at 50% 50%, rgba(16, 185, 129, 0.06) 0%, transparent 60%)",
                "shine-sweep":
                    "linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.08) 50%, transparent 75%)",
            },
            keyframes: {
                floatOrb: {
                    "0%, 100%": { transform: "translate(0, 0) scale(1)" },
                    "33%": { transform: "translate(30px, -30px) scale(1.05)" },
                    "66%": { transform: "translate(-20px, 20px) scale(0.95)" },
                },
                fadeIn: {
                    from: { opacity: "0", transform: "translateY(16px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
                slideUp: {
                    from: { opacity: "0", transform: "translateY(24px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
                slideInLeft: {
                    from: { opacity: "0", transform: "translateX(-20px)" },
                    to: { opacity: "1", transform: "translateX(0)" },
                },
                scaleIn: {
                    from: { opacity: "0", transform: "scale(0.9)" },
                    to: { opacity: "1", transform: "scale(1)" },
                },
                shimmer: {
                    "0%": { backgroundPosition: "-200% 0" },
                    "100%": { backgroundPosition: "200% 0" },
                },
                glowPulse: {
                    "0%, 100%": { boxShadow: "0 0 20px rgba(124, 58, 237, 0.15)" },
                    "50%": { boxShadow: "0 0 40px rgba(124, 58, 237, 0.3)" },
                },
                gradientShift: {
                    "0%, 100%": { backgroundPosition: "0% 50%" },
                    "50%": { backgroundPosition: "100% 50%" },
                },
                pulseDot: {
                    "0%, 100%": { opacity: "1", transform: "scale(1)" },
                    "50%": { opacity: "0.5", transform: "scale(1.5)" },
                },
                borderGlow: {
                    "0%, 100%": { borderColor: "rgba(124, 58, 237, 0.3)" },
                    "50%": { borderColor: "rgba(124, 58, 237, 0.6)" },
                },
                shineSweep: {
                    from: { backgroundPosition: "-200% 0" },
                    to: { backgroundPosition: "200% 0" },
                },
                slideDown: {
                    from: { opacity: "0", transform: "translateY(-8px) scaleY(0.95)" },
                    to: { opacity: "1", transform: "translateY(0) scaleY(1)" },
                },
                routePulse: {
                    "0%, 100%": { opacity: "0.3" },
                    "50%": { opacity: "1" },
                },
                marquee: {
                    "0%": { transform: "translateX(0)" },
                    "100%": { transform: "translateX(-50%)" },
                },
                toastIn: {
                    from: { opacity: "0", transform: "translateX(100%) scale(0.9)" },
                    to: { opacity: "1", transform: "translateX(0) scale(1)" },
                },
                toastOut: {
                    from: { opacity: "1", transform: "translateX(0) scale(1)" },
                    to: { opacity: "0", transform: "translateX(100%) scale(0.9)" },
                },
                pulseRing: {
                    "0%": { transform: "scale(1)", opacity: "0.6" },
                    "100%": { transform: "scale(2.5)", opacity: "0" },
                },
                tiltShine: {
                    "0%": { backgroundPosition: "-200% 0" },
                    "100%": { backgroundPosition: "200% 0" },
                },
                revealUp: {
                    from: { opacity: "0", transform: "translateY(40px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
                glowBreathe: {
                    "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
                    "50%": { opacity: "0.7", transform: "scale(1.05)" },
                },
                slideInRight: {
                    from: { opacity: "0", transform: "translateX(30px)" },
                    to: { opacity: "1", transform: "translateX(0)" },
                },
                dashTravel: {
                    to: { strokeDashoffset: "0" },
                },
                countUp: {
                    from: { opacity: "0", transform: "translateY(10px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
            },
            animation: {
                float: "floatOrb 12s ease-in-out infinite",
                "float-delayed": "floatOrb 16s ease-in-out infinite 4s reverse",
                "float-slow": "floatOrb 20s ease-in-out infinite 2s",
                "fade-in": "fadeIn 0.6s ease-out forwards",
                "slide-up": "slideUp 0.5s ease-out forwards",
                "slide-in-left": "slideInLeft 0.4s ease-out forwards",
                "slide-in-right": "slideInRight 0.4s ease-out forwards",
                "scale-in": "scaleIn 0.4s ease-out forwards",
                shimmer: "shimmer 2s linear infinite",
                "glow-pulse": "glowPulse 3s ease-in-out infinite",
                "gradient-shift": "gradientShift 6s ease infinite",
                "pulse-dot": "pulseDot 2s ease-in-out infinite",
                "border-glow": "borderGlow 3s ease-in-out infinite",
                "shine-sweep": "shineSweep 3s ease-in-out infinite",
                "slide-down": "slideDown 0.2s ease-out forwards",
                "route-pulse": "routePulse 1.5s ease-in-out infinite",
                marquee: "marquee 30s linear infinite",
                "marquee-fast": "marquee 20s linear infinite",
                "toast-in": "toastIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                "toast-out": "toastOut 0.3s ease-in forwards",
                "pulse-ring": "pulseRing 1.5s ease-out infinite",
                "tilt-shine": "tiltShine 3s ease-in-out infinite",
                "reveal-up": "revealUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                "glow-breathe": "glowBreathe 4s ease-in-out infinite",
                "dash-travel": "dashTravel 2s linear forwards",
                "count-up": "countUp 0.5s ease-out forwards",
            },
        },
    },
    plugins: [],
};
export default config;
