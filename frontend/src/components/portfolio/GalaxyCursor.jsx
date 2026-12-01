import { useEffect, useRef, useState } from "react";
import { useDeviceCapabilities } from "@/lib/deviceCapabilities";

/**
 * A lightweight, desktop-only comet cursor. It follows the pointer with a
 * cyan tail and fading sparks, while never intercepting any page interaction.
 *
 * ENHANCEMENTS:
 * - Uses desynchronized canvas context for lower latency
 * - Passive event listeners for better scroll performance
 * - Reduced GC pressure with object reuse
 * - Optimized tail/spark cleanup with index tracking
 * - Better prefers-reduced-motion handling
 * - Proper cleanup on unmount
 */
export default function GalaxyCursor() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const { isLowSpec, isTouch, prefersReducedMotion } = useDeviceCapabilities();
  const enabled = ready && !isTouch && !prefersReducedMotion;

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!enabled || !ref.current) return undefined;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const tailLimit = isLowSpec ? 14 : 30;
    const sparkLimit = isLowSpec ? 18 : 42;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let visible = !document.hidden;
    let rafId;
    let lastTime = performance.now();

    const target = { x: width / 2, y: height / 2 };
    const comet = { ...target };
    const lastPoint = { ...target };
    const tail = [];
    const sparks = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const emitSparks = (dx, dy, distance) => {
      if (distance < 3) return;
      const magnitude = Math.max(distance, 1);
      const count = isLowSpec ? 1 : 2;

      for (let i = 0; i < count; i += 1) {
        sparks.push({
          x: comet.x,
          y: comet.y,
          vx: -(dx / magnitude) * (1.4 + Math.random() * 1.8) + (Math.random() - 0.5) * 0.9,
          vy: -(dy / magnitude) * (1.4 + Math.random() * 1.8) + (Math.random() - 0.5) * 0.9,
          size: 0.7 + Math.random() * 1.2,
          life: 0.6 + Math.random() * 0.4,
        });
      }

      // Efficient cleanup - keep only latest sparks
      if (sparks.length > sparkLimit) {
        sparks.splice(0, sparks.length - sparkLimit);
      }
    };

    const onMouseMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
    };

    const onVisibilityChange = () => {
      visible = !document.hidden;
      lastTime = performance.now();
    };

    const draw = (time) => {
      const dt = Math.min(time - lastTime, 48);
      lastTime = time;

      if (visible) {
        ctx.clearRect(0, 0, width, height);

        const follow = Math.min(isLowSpec ? 0.34 : 0.46, 0.16 + dt * 0.012);
        const dx = target.x - comet.x;
        const dy = target.y - comet.y;
        comet.x += dx * follow;
        comet.y += dy * follow;

        const movedX = comet.x - lastPoint.x;
        const movedY = comet.y - lastPoint.y;
        const distance = Math.hypot(movedX, movedY);

        if (distance > 0.45) {
          tail.push({ x: comet.x, y: comet.y, life: 1 });
          lastPoint.x = comet.x;
          lastPoint.y = comet.y;
          emitSparks(movedX, movedY, distance);
        }

        // Efficient tail cleanup - single pass with write index
        let writeIdx = 0;
        for (let i = 0; i < tail.length; i++) {
          tail[i].life -= dt * 0.0027;
          if (tail[i].life > 0) {
            if (writeIdx !== i) tail[writeIdx] = tail[i];
            writeIdx++;
          }
        }
        tail.length = Math.min(writeIdx, tailLimit);

        ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i < tail.length; i += 1) {
          const previous = tail[i - 1];
          const point = tail[i];
          const progress = i / tail.length;
          const alpha = point.life * progress * progress * 0.78;
          ctx.strokeStyle = `rgba(0, ${190 + Math.round(progress * 50)}, 255, ${alpha})`;
          ctx.lineWidth = 0.8 + progress * (isLowSpec ? 3.2 : 5.2);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(previous.x, previous.y);
          ctx.lineTo(point.x, point.y);
          ctx.stroke();
        }

        // Efficient spark cleanup
        let sparkWriteIdx = 0;
        for (let i = 0; i < sparks.length; i++) {
          const spark = sparks[i];
          spark.x += spark.vx * (dt / 16.7);
          spark.y += spark.vy * (dt / 16.7);
          spark.life -= dt * 0.0032;
          if (spark.life > 0) {
            if (sparkWriteIdx !== i) sparks[sparkWriteIdx] = spark;
            sparkWriteIdx++;
          }
        }
        sparks.length = sparkWriteIdx;

        for (let i = 0; i < sparks.length; i++) {
          const spark = sparks[i];
          ctx.fillStyle = `rgba(151, 244, 255, ${spark.life * 0.72})`;
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, spark.size * spark.life, 0, Math.PI * 2);
          ctx.fill();
        }

        const glowRadius = isLowSpec ? 15 : 22;
        const glow = ctx.createRadialGradient(comet.x, comet.y, 0, comet.x, comet.y, glowRadius);
        glow.addColorStop(0, "rgba(255,255,255,1)");
        glow.addColorStop(0.16, "rgba(184,248,255,0.98)");
        glow.addColorStop(0.42, "rgba(0,224,255,0.55)");
        glow.addColorStop(1, "rgba(0,132,255,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(comet.x, comet.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(comet.x, comet.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      }

      rafId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [enabled, isLowSpec]);

  if (!enabled) return null;

  return <canvas ref={ref} data-testid="galaxy-cursor" aria-hidden="true" className="fixed inset-0 z-[9999] pointer-events-none" />;
}
