import { useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "./Section";
import { useDeviceCapabilities } from "@/lib/deviceCapabilities";

/**
 * ParticleSystem — lightweight ambient particles for depth and atmosphere.
 * Respects prefers-reduced-motion and runs on canvas for performance.
 * On low-spec devices, particle count is reduced automatically and connections are disabled.
 */
export default function ParticleSystem({
  className = "",
  particleCount = 50,
  color = "rgba(0, 240, 255, 0.4)",
  sizeRange = [1, 3],
  speedRange = [0.1, 0.5],
  interactionRadius = 150
}) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0, active: false });
  const reducedMotion = useReducedMotion();
  const { isLowSpec, particleCount: deviceParticleCount } = useDeviceCapabilities();

  // Use device-appropriate particle count
  const count = deviceParticleCount > 0 ? deviceParticleCount : (isLowSpec ? Math.min(particleCount, 20) : particleCount);
  // Disable connections on low-spec devices (O(n²) complexity)
  const enableConnections = !isLowSpec && !reducedMotion;

  // Initialize particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    // Create particles
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      vx: (Math.random() - 0.5) * (speedRange[1] - speedRange[0]) + speedRange[0],
      vy: (Math.random() - 0.5) * (speedRange[1] - speedRange[0]) + speedRange[0],
      size: Math.random() * (sizeRange[1] - sizeRange[0]) + sizeRange[0],
      opacity: Math.random() * 0.5 + 0.1,
      hue: Math.random() * 60 + 180, // Cyan to blue range
    }));

    let lastTime = 0;

    const animate = (time) => {
      if (reducedMotion) {
        // Just draw static particles
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesRef.current.forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = color.replace("0.4", String(p.opacity));
          ctx.fill();
        });
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const dt = (time - lastTime) / 1000; // delta in seconds
      lastTime = time;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      const { x: mx, y: my, active } = mouseRef.current;

      particlesRef.current.forEach(p => {
        // Mouse interaction - particles move away from cursor
        if (active) {
          const dx = p.x - mx;
          const dy = p.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < interactionRadius && dist > 0) {
            const force = (interactionRadius - dist) / interactionRadius * 0.5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Apply velocity with damping
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;

        // Wrap around edges
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 100%, 50%, ${p.opacity})`;
        ctx.fill();
      });

      // Draw connections between nearby particles (disabled on low-spec for performance)
      if (enableConnections) {
        ctx.strokeStyle = "rgba(0, 240, 255, 0.05)";
        ctx.lineWidth = 0.5;
        for (let i = 0; i < particlesRef.current.length; i++) {
          for (let j = i + 1; j < particlesRef.current.length; j++) {
            const p1 = particlesRef.current[i];
            const p2 = particlesRef.current[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    // Mouse tracking
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [count, reducedMotion, color, sizeRange, speedRange, interactionRadius]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
      aria-hidden="true"
      style={{ width: "100%", height: "100%" }}
    />
  );
}