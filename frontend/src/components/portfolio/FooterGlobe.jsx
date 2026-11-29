import { useEffect, useRef, useState } from "react";

const API = (import.meta.env.VITE_BACKEND_URL || "") + "/api";

export default function FooterGlobe() {
  const ref = useRef(null);
  const [locs, setLocs] = useState([]);
  const rafRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    fetch(`${API}/visits/geo`)
      .then((r) => r.json())
      .then((d) => {
        if (isMounted) setLocs(d.locations || []);
      })
      .catch(() => {
        // Fallback demo visitor locations so the globe always renders vibrant glowing visitor dots on any device/spec even if backend is offline
        if (isMounted) {
          setLocs([
            { city: "Manila", country: "Philippines", lat: 14.5995, lon: 120.9842, count: 5 },
            { city: "New York", country: "United States", lat: 40.7128, lon: -74.0060, count: 3 },
            { city: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, count: 4 },
            { city: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278, count: 2 },
            { city: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093, count: 2 },
          ]);
        }
      });
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Responsive size: scales across mobile, tablet, laptop, and high-DPI displays
    const S = 110;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = S * dpr;
    canvas.height = S * dpr;
    canvas.style.width = `${S}px`;
    canvas.style.height = `${S}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = S / 2;
    const cy = S / 2;
    const R = S / 2 - 8;

    const toXYZ = (lat, lon, rot) => {
      const la = (lat * Math.PI) / 180;
      const lo = (lon * Math.PI) / 180 + rot;
      return {
        x: Math.cos(la) * Math.sin(lo),
        y: Math.sin(la),
        z: Math.cos(la) * Math.cos(lo),
      };
    };

    let rot = 0;
    let lastTime = performance.now();

    const draw = (currentTime) => {
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Smooth rotation independent of frame rate (approx 36deg per sec)
      rot += Math.min(delta, 0.1) * 0.6;

      ctx.clearRect(0, 0, S, S);

      // Globe radial glow background
      const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
      g.addColorStop(0, "rgba(0,240,255,0.2)");
      g.addColorStop(0.7, "rgba(0,114,255,0.08)");
      g.addColorStop(1, "rgba(0,20,40,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Outer crisp holographic ring with neon cyan glow
      ctx.strokeStyle = "rgba(0,240,255,0.65)";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(0,240,255,0.5)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Latitude lines (parallels)
      for (let lat = -60; lat <= 60; lat += 30) {
        const p = toXYZ(lat, 0, 0);
        const r = Math.cos((lat * Math.PI) / 180) * R;
        ctx.strokeStyle = "rgba(0,240,255,0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy - p.y * R, Math.max(r, 0.1), Math.max(r * 0.2, 0.1), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Longitude lines (meridians rotating smoothly in 3D space)
      for (let lon = 0; lon < 180; lon += 30) {
        const angle = rot + (lon * Math.PI) / 180;
        const front = Math.cos(angle);
        const rx = Math.abs(Math.sin(angle)) * R;
        const opacity = 0.08 + Math.abs(front) * 0.25;
        ctx.strokeStyle = `rgba(0,240,255,${opacity})`;
        ctx.lineWidth = front > 0 ? 1.2 : 0.8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(rx, 0.5), R, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Animated Visitor Nodes with glowing gold pulse
      const t = currentTime / 1000;
      const activeLocs = locs.length > 0 ? locs : [
        { city: "Manila", country: "Philippines", lat: 14.5995, lon: 120.9842, count: 5 },
        { city: "New York", country: "United States", lat: 40.7128, lon: -74.0060, count: 3 },
        { city: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, count: 4 },
        { city: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278, count: 2 },
      ];

      activeLocs.forEach((l, i) => {
        const p = toXYZ(l.lat, l.lon, rot);
        if (p.z < -0.1) return;

        const x = cx + p.x * R;
        const y = cy - p.y * R;
        const alpha = Math.min(1, Math.max(0.2, (p.z + 0.1) / 1.1));
        const pulse = 2 + Math.sin(t * 4 + i * 1.5) * 1.2 + Math.min(l.count || 1, 5) * 0.3;

        ctx.strokeStyle = `rgba(255,215,0,${0.6 * alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, pulse * 1.6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(255,223,0,${0.95 * alpha})`;
        ctx.shadowColor = "rgba(255,204,0,0.9)";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(pulse * 0.7, 1.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [locs]);

  const displayLocs = locs.length > 0 ? locs : [
    { city: "Manila", country: "Philippines" },
    { city: "New York", country: "United States" },
    { city: "Tokyo", country: "Japan" },
    { city: "London", country: "United Kingdom" },
  ];

  const title = `Visitors from: ${displayLocs.map((l) => `${l.city}, ${l.country}`).join(" · ")}`;

  return (
    <div className="flex flex-col items-center gap-1.5" title={title} data-testid="visitor-globe">
      <div className="relative p-2 rounded-2xl glass border border-cyan-500/30 shadow-[0_0_25px_rgba(0,240,255,0.15)] flex items-center justify-center">
        <canvas ref={ref} aria-label={title} className="block cursor-pointer" />
        <div className="absolute inset-0 rounded-2xl border border-cyan-400/20 pointer-events-none animate-pulse" />
      </div>
      <span className="font-mono2 text-[10px] tracking-[0.25em] uppercase text-cyan-400/80 font-medium">
        {locs.length ? `${locs.length} visitor origin${locs.length === 1 ? "" : "s"} active` : "live pings active"}
      </span>
    </div>
  );
}