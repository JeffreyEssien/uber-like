"use client";

import { useEffect, useRef } from "react";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    opacity: number;
}

export default function ParticleBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouseRef = useRef({ x: -9999, y: -9999 });
    const particlesRef = useRef<Particle[]>([]);
    const animRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        let width = 0;
        let height = 0;

        function resize() {
            if (!canvas) return;
            width = canvas.parentElement?.clientWidth || window.innerWidth;
            height = canvas.parentElement?.clientHeight || window.innerHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx!.scale(dpr, dpr);
        }

        function initParticles() {
            const count = Math.min(80, Math.floor((width * height) / 12000));
            particlesRef.current = Array.from({ length: count }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                size: Math.random() * 2 + 0.5,
                opacity: Math.random() * 0.5 + 0.1,
            }));
        }

        function draw() {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);

            const particles = particlesRef.current;
            const mouse = mouseRef.current;
            const connectDistance = 120;
            const mouseRepelDistance = 150;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];

                // Mouse repel
                const dx = p.x - mouse.x;
                const dy = p.y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouseRepelDistance && dist > 0) {
                    const force = (mouseRepelDistance - dist) / mouseRepelDistance;
                    p.vx += (dx / dist) * force * 0.3;
                    p.vy += (dy / dist) * force * 0.3;
                }

                // Damping
                p.vx *= 0.98;
                p.vy *= 0.98;

                // Update position
                p.x += p.vx;
                p.y += p.vy;

                // Wrap
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = 0;

                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(139, 92, 246, ${p.opacity})`;
                ctx.fill();

                // Draw connections
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const cdx = p.x - p2.x;
                    const cdy = p.y - p2.y;
                    const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
                    if (cdist < connectDistance) {
                        const alpha = (1 - cdist / connectDistance) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }

            animRef.current = requestAnimationFrame(draw);
        }

        function handleMouseMove(e: MouseEvent) {
            const rect = canvas!.getBoundingClientRect();
            mouseRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
        }

        function handleMouseLeave() {
            mouseRef.current = { x: -9999, y: -9999 };
        }

        resize();
        initParticles();
        draw();

        window.addEventListener("resize", () => {
            resize();
            initParticles();
        });
        canvas.addEventListener("mousemove", handleMouseMove);
        canvas.addEventListener("mouseleave", handleMouseLeave);

        return () => {
            cancelAnimationFrame(animRef.current);
            window.removeEventListener("resize", resize);
            canvas.removeEventListener("mousemove", handleMouseMove);
            canvas.removeEventListener("mouseleave", handleMouseLeave);
        };
    }, []);

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-auto z-0">
            {/* Gradient mesh */}
            <div className="absolute inset-0 bg-gradient-mesh" />

            {/* Animated orbs */}
            <div className="absolute w-[600px] h-[600px] rounded-full blur-[120px] bg-accent-violet/10 -top-[200px] -right-[150px] animate-float" />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-[120px] bg-accent-blue/8 -bottom-[100px] -left-[100px] animate-float-delayed" />
            <div className="absolute w-[350px] h-[350px] rounded-full blur-[100px] bg-accent-emerald/6 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-float-slow" />

            {/* Canvas particles */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0"
                style={{ pointerEvents: "auto" }}
            />
        </div>
    );
}
