import { useEffect, useRef, useState } from "react";

export default function GalaxyCursor() {
  const ref = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [quality, setQuality] = useState("high"); // "high" | "low"

  // SSR safety + device capability detection
  useEffect(() => {
    setIsReady(true);
    const cores = navigator.hardwareConcurrency || 4;
    setQuality(cores <= 4 ? "low" : "high");

    // Respect prefers-reduced-motion globally
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setEnabled(!motionQuery.matches);
    updateMotion();
    motionQuery.addEventListener("change", updateMotion);

    // On coarse pointer (touch), only enable if not a phone (tablets with stylus/mouse can benefit)
    const pointerQuery = window.matchMedia("(pointer: coarse)");
    const updatePointer = () => {
      if (pointerQuery.matches) {
        // Check if it's likely a tablet (wider viewport) vs phone
        const isTablet = window.innerWidth >= 768;
        setEnabled(isTablet && !motionQuery.matches);
      } else {
        setEnabled(!motionQuery.matches);
      }
    };
    updatePointer();
    pointerQuery.addEventListener("change", updatePointer);

    return () => {
      motionQuery.removeEventListener("change", updateMotion);
      pointerQuery.removeEventListener("change", updatePointer);
    };
  }, []);

  useEffect(() => {
    if (!isReady || !enabled || !ref.current) return undefined;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;

    // Adaptive quality: fewer particles, simpler effects on low-end
    const MAX_STARS = quality === "high" ? 220 : 120;
    const ARM_COUNT = quality === "high" ? 70 : 35;
    const STAR_SPAWN = quality === "high" ? 2 : 1;
    const HOVER_SPAWN = quality === "high" ? 4 : 2;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const mouse = { x: w / 2, y: h / 2 };
    const pos = { x: w / 2, y: h / 2 };
    let hover = false;
    const stars = [];
    const arms = [];

    for (let i = 0; i < ARM_COUNT; i += 1) {
      arms.push({
        t: Math.random(),
        arm: i % 2,
        off: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 1.6 + 0.4,
        hue: Math.random() < 0.7 ? 187 : 280,
        speed: 0.15 + Math.random() * 0.2,
      });
    }

    const spawnStars = (clientX, clientY, count) => {
      for (let i = 0; i < count; i += 1) {
        stars.push({
          x: clientX + (Math.random() - 0.5) * 10,
          y: clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2 - 0.2,
          life: 1,
          decay: 0.012 + Math.random() * 0.02,
          size: Math.random() * 1.8 + 0.4,
          hue: [187, 265, 45, 210][Math.floor(Math.random() * 4)],
          tw: Math.random() * Math.PI * 2,
        });
      }
      if (stars.length > MAX_STARS) stars.splice(0, stars.length - MAX_STARS);
    };

    const onMove = (e) => {
      let clientX, clientY;
      if (e.type.startsWith("touch")) {
        const touch = e.touches[0] || e.changedTouches[0];
        if (!touch) return;
        clientX = touch.clientX;
        clientY = touch.clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      mouse.x = clientX;
      mouse.y = clientY;
      hover =
        e.target instanceof Element &&
        !!e.target.closest("a,button,input,textarea,select,[data-hoverable]");
      spawnStars(clientX, clientY, hover ? HOVER_SPAWN : STAR_SPAWN);
    };

    // Listen to both mouse and touch for hybrid devices
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchstart", onMove, { passive: true });

    let rot = 0;
    let lastTime = performance.now();
    let raf;

    const draw = (currentTime) => {
      // Frame-rate independent delta (capped at 100ms to prevent spiral on tab wake)
      const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      ctx.clearRect(0, 0, w, h);

      // Smooth follow with delta-time easing
      const followSpeed = 1 - Math.pow(0.2, delta * 60);
      pos.x += (mouse.x - pos.x) * followSpeed;
      pos.y += (mouse.y - pos.y) * followSpeed;

      // Delta-time rotation (~0.72 rad/sec ≈ 41°/sec)
      rot += delta * 0.72;

      ctx.globalCompositeOperation = "lighter";

      // Trail stars
      for (let i = stars.length - 1; i >= 0; i -= 1) {
        const s = stars[i];
        s.x += s.vx * delta * 60;
        s.y += s.vy * delta * 60;
        s.life -= s.decay * delta * 60;
        if (s.life <= 0) {
          stars.splice(i, 1);
          continue;
        }
        s.tw += 0.15 * delta * 60;
        const tw = 0.6 + 0.4 * Math.sin(s.tw);
        ctx.globalAlpha = s.life * tw;
        ctx.fillStyle = `hsl(${s.hue} 100% 75%)`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Core glow
      const R = hover ? 36 : 27;
      const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, R);
      g.addColorStop(0, "rgba(255,255,255,0.9)");
      g.addColorStop(0.15, "rgba(0,240,255,0.55)");
      g.addColorStop(0.45, "rgba(168,85,247,0.28)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, R, 0, Math.PI * 2);
      ctx.fill();

      // Spiral arms
      for (let i = 0; i < arms.length; i += 1) {
        const p = arms[i];
        const a = rot * p.speed * 6 + p.arm * Math.PI + p.t * 4.2 + p.off;
        const r = 2 + p.t * (hover ? 25 : 18);
        const x = pos.x + Math.cos(a) * r * 1.25;
        const y = pos.y + Math.sin(a) * r * 0.55;
        ctx.globalAlpha = (1 - p.t) * 0.8 + 0.15;
        ctx.fillStyle = `hsl(${p.hue} 100% ${70 + p.t * 20}%)`;
        ctx.beginPath();
        ctx.arc(x, y, p.size * (1 - p.t * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }

      if (hover) {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = "rgba(0,240,255,0.9)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 32 + Math.sin(rot * 6) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchstart", onMove);
      window.removeEventListener("resize", resize);
    };
  }, [isReady, enabled, quality]);

  if (!isReady || !enabled) return null;

  return (
    <canvas
      ref={ref}
      data-testid="galaxy-cursor"
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none"
    />
  );
}