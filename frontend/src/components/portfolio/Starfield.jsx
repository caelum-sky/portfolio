import { useEffect, useRef, useState, useMemo } from "react";
import { useDeviceCapabilities } from "@/lib/deviceCapabilities";

/**
 * Enhanced Cosmic Background — Starfield, Planets, Orbits & Shooting Stars
 *
 * Features:
 * - Multi-layer starfield with organic twinkling (4 star types)
 * - Shooting stars (diagonal, cyan/white trail, infrequent ~1 per 8-15s)
 * - 5 distinct rotating planets with unique appearances positioned by section
 * - Orbital systems with elliptical paths and orbiting moons
 * - Parallax depth (mouse-responsive on desktop, layered star speeds)
 * - Respects prefers-reduced-motion
 * - Pauses when tab hidden, responsive particle counts
 * - 60fps desktop / 30fps mobile target
 */
export default function Starfield() {
  const ref = useRef(null);
  const { prefersReducedMotion, isLowSpec, starfieldCount } = useDeviceCapabilities();
  const [isVisible, setIsVisible] = useState(true);
  // Use refs (not state) for values that change every animation frame.
  // Putting them in state would put them in the effect dependency array and
  // destroy/recreate the RAF loop every frame — a major performance bug.
  const mousePos = useRef({ x: 0.5, y: 0.5 });

  // Don't render canvas if disabled by device capabilities
  // When prefersReducedMotion is true, still render but with static content
  const canvasEnabled = starfieldCount > 0;

  // Track visibility for performance
  useEffect(() => {
    const handleVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Mouse parallax on desktop (non-touch)
  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches) return;

    const handleMouseMove = (e) => {
      mousePos.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Planet definitions - 5 distinct planets, each anchored to a section
  // They maintain their relative position as user scrolls, creating parallax depth
  const PLANET_DEFINITIONS = useMemo(() => [
    {
      // 1. Cyan-Blue Ice World - anchored near Hero/Home section
      id: "ice-world",
      sectionAnchor: "home",
      type: "ice",
      baseColor: "#00f0ff",
      secondaryColor: "#00b8d4",
      glowColor: "rgba(0, 240, 255, 0.4)",
      radius: 80,
      baseOrbitRadius: 380,
      orbitSpeed: 0.00012,
      orbitEccentricity: 0.1,
      orbitAngle: 0,
      rotationSpeed: 0.0003,
      hasRings: false,
      rings: null,
      moons: [
        { radius: 12, distance: 110, speed: 0.002, color: "#a0d0ff" },
        { radius: 8, distance: 140, speed: 0.0015, color: "#80c0ff" },
      ],
    },
    {
      // 2. Purple Gas Giant - anchored near About section
      id: "purple-giant",
      sectionAnchor: "about",
      type: "gas",
      baseColor: "#a855f7",
      secondaryColor: "#7c3aed",
      glowColor: "rgba(168, 85, 247, 0.35)",
      radius: 100,
      baseOrbitRadius: 520,
      orbitSpeed: 0.00008,
      orbitEccentricity: 0.15,
      orbitAngle: 2.5,
      rotationSpeed: 0.0005,
      hasRings: false,
      rings: null,
      moons: [
        { radius: 15, distance: 140, speed: 0.0018, color: "#d8b4fe" },
        { radius: 10, distance: 170, speed: 0.0012, color: "#c4b5fd" },
        { radius: 7, distance: 200, speed: 0.0009, color: "#ddd6fe" },
      ],
    },
    {
      // 3. Dark Blue Gas Giant - anchored near Skills section
      id: "dark-giant",
      sectionAnchor: "languages-tools",
      type: "gas-dark",
      baseColor: "#1e3a5f",
      secondaryColor: "#0f172a",
      glowColor: "rgba(30, 58, 95, 0.3)",
      radius: 90,
      baseOrbitRadius: 680,
      orbitSpeed: 0.00005,
      orbitEccentricity: 0.08,
      orbitAngle: 4.2,
      rotationSpeed: 0.0004,
      hasRings: false,
      rings: null,
      moons: [
        { radius: 14, distance: 125, speed: 0.0022, color: "#3b82f6" },
        { radius: 9, distance: 160, speed: 0.0016, color: "#60a5fa" },
      ],
    },
    {
      // 4. Saturn-like with Rings - anchored near Experience/Projects
      id: "saturn",
      sectionAnchor: "experience",
      type: "saturn",
      baseColor: "#facc15",
      secondaryColor: "#f59e0b",
      glowColor: "rgba(250, 204, 21, 0.3)",
      radius: 85,
      baseOrbitRadius: 480,
      orbitSpeed: 0.0001,
      orbitEccentricity: 0.12,
      orbitAngle: 1.2,
      rotationSpeed: 0.0006,
      hasRings: true,
      rings: {
        innerRadius: 105,
        outerRadius: 155,
        color: "rgba(250, 204, 21, 0.25)",
        ringColor1: "rgba(250, 204, 21, 0.35)",
        ringColor2: "rgba(245, 158, 11, 0.25)",
        rotationSpeed: 0.0002,
      },
      moons: [
        { radius: 16, distance: 180, speed: 0.0015, color: "#fde047" },
        { radius: 11, distance: 220, speed: 0.0011, color: "#fef08a" },
        { radius: 8, distance: 260, speed: 0.0008, color: "#fef9c3" },
      ],
    },
    {
      // 5. Small Rocky Moon/Planet - anchored near Certifications/Contact
      id: "rocky-moon",
      sectionAnchor: "certifications",
      type: "rocky",
      baseColor: "#64748b",
      secondaryColor: "#475569",
      glowColor: "rgba(100, 116, 139, 0.2)",
      radius: 45,
      baseOrbitRadius: 280,
      orbitSpeed: 0.00025,
      orbitEccentricity: 0.2,
      orbitAngle: 5.5,
      rotationSpeed: 0.0002,
      hasRings: false,
      rings: null,
      moons: [],
    },
  ], []);

  // Star types with different characteristics - 4 distinct types
  const STAR_TYPES = useMemo(() => [
    { // Tiny - most numerous, subtle twinkle, farthest depth
      countFactor: 0.5,
      sizeRange: [0.3, 0.7],
      speedRange: [0.015, 0.035],
      twinkleSpeed: [0.02, 0.05],
      twinkleAmp: 0.4,
      baseAlpha: 0.15,
      color: "#a5d6ff",
      parallaxDepth: 0.15,
    },
    { // Small - standard stars
      countFactor: 0.3,
      sizeRange: [0.6, 1.2],
      speedRange: [0.01, 0.025],
      twinkleSpeed: [0.015, 0.04],
      twinkleAmp: 0.5,
      baseAlpha: 0.25,
      color: "#cfe9ff",
      parallaxDepth: 0.25,
    },
    { // Medium - brighter, slower
      countFactor: 0.15,
      sizeRange: [1.0, 1.8],
      speedRange: [0.005, 0.015],
      twinkleSpeed: [0.01, 0.03],
      twinkleAmp: 0.6,
      baseAlpha: 0.35,
      color: "#e8f4ff",
      parallaxDepth: 0.4,
    },
    { // Bright - rare, prominent twinkle, closest depth
      countFactor: 0.05,
      sizeRange: [1.5, 2.5],
      speedRange: [0.002, 0.01],
      twinkleSpeed: [0.008, 0.02],
      twinkleAmp: 0.7,
      baseAlpha: 0.5,
      color: "#ffffff",
      parallaxDepth: 0.6,
    },
  ], []);

  // Main canvas animation
  useEffect(() => {
    if (!canvasEnabled || !isVisible) return;

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w, h;
    let stars = [];
    let shootingStars = [];
    let planets = [];
    let lastTime = 0;
    let frameCount = 0;

    // Target frame rate: 60fps desktop, 30fps mobile (controlled by requestAnimationFrame)
    // We'll use a simple frame skip for low-spec devices
    const frameSkip = isLowSpec ? 2 : 1;

    const initPlanets = () => {
      // Defensive: ensure PLANET_DEFINITIONS is an array
      const defs = Array.isArray(PLANET_DEFINITIONS) ? PLANET_DEFINITIONS : [];
      planets = defs.map((def) => ({
        ...def,
        rotation: Math.random() * Math.PI * 2,
        moons: Array.isArray(def.moons) ? def.moons.map((moon) => ({
          ...moon,
          angle: Math.random() * Math.PI * 2,
        })) : [],
        ringRotation: 0,
      }));
    };

    const seed = () => {
      stars = [];
      const totalCount = Math.min(starfieldCount, Math.floor((w * h) / 5000));

      // Defensive: ensure STAR_TYPES is an array
      const types = Array.isArray(STAR_TYPES) ? STAR_TYPES : [];
      types.forEach((type) => {
        const count = Math.floor(totalCount * (type.countFactor || 0));
        for (let i = 0; i < count; i++) {
          stars.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: (type.sizeRange?.[0] ?? 0.5) + Math.random() * ((type.sizeRange?.[1] ?? 1) - (type.sizeRange?.[0] ?? 0.5)),
            drift: (type.speedRange?.[0] ?? 0.01) + Math.random() * ((type.speedRange?.[1] ?? 0.02) - (type.speedRange?.[0] ?? 0.01)),
            tw: Math.random() * Math.PI * 2,
            twSpeed: (type.twinkleSpeed?.[0] ?? 0.01) + Math.random() * ((type.twinkleSpeed?.[1] ?? 0.03) - (type.twinkleSpeed?.[0] ?? 0.01)),
            twAmp: type.twinkleAmp ?? 0.5,
            baseAlpha: type.baseAlpha ?? 0.2,
            color: type.color ?? "#ffffff",
            parallaxDepth: type.parallaxDepth ?? 0.3,
          });
        }
      });

      // Shooting stars pool
      shootingStars = [];
    };

    const spawnShootingStar = () => {
      if (prefersReducedMotion) return;

      // Infrequent: ~1 every 8-15 seconds
      // At 60fps: 8s = 480 frames, 15s = 900 frames
      // Probability per frame: 1/480 ≈ 0.002 to 1/900 ≈ 0.0011
      if (Math.random() > 0.0012) return;

      const fromTop = Math.random() > 0.5;
      const startX = fromTop ? Math.random() * w * 0.8 + w * 0.1 : -50;
      const startY = fromTop ? -50 : Math.random() * h * 0.8 + h * 0.1;
      // Diagonal angles: top-left to bottom-right or top-right to bottom-left
      const angle = fromTop
        ? Math.PI / 4 + Math.random() * Math.PI / 4  // 45-90 degrees
        : -Math.PI / 4 - Math.random() * Math.PI / 4; // -45 to -90 degrees
      const speed = 8 + Math.random() * 6;
      const length = 80 + Math.random() * 120;
      // Cyan or white trails
      const color = Math.random() > 0.5 ? "#00f0ff" : "#ffffff";

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length,
        life: 1,
        color,
        trail: [],
      });
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      initPlanets();
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const draw = (timestamp) => {
      // Frame rate control for low-spec devices
      frameCount++;
      if (frameCount % frameSkip !== 0) {
        raf = requestAnimationFrame(draw);
        return;
      }

      const dt = timestamp - (lastTime || timestamp);
      lastTime = timestamp;

      ctx.clearRect(0, 0, w, h);

      // Parallax offset based on mouse position (desktop only) - disabled for reduced motion
      const parallaxX = prefersReducedMotion ? 0 : (mousePos.current.x - 0.5) * 80;
      const parallaxY = prefersReducedMotion ? 0 : (mousePos.current.y - 0.5) * 50;

      // Draw stars with parallax depth layers (4 layers)
      // Defensive: ensure stars is an array
      const starsArray = Array.isArray(stars) ? stars : [];
      for (let i = 0; i < starsArray.length; i++) {
        const s = starsArray[i];
        if (!s) continue;

        if (!prefersReducedMotion) {
          s.tw += s.twSpeed ?? 0;
          s.y += s.drift ?? 0;
          if (s.y > h + 2) s.y = -2;
        }

        // Organic twinkling using multiple sine waves (static for reduced motion)
        const twinkle = prefersReducedMotion
          ? 1 // Static brightness
          : 0.5 + 0.5 * Math.sin(s.tw ?? 0) * (s.twAmp ?? 0.5) +
            0.15 * Math.sin((s.tw ?? 0) * 2.3) * (s.twAmp ?? 0.5) +
            0.08 * Math.sin((s.tw ?? 0) * 3.7) * (s.twAmp ?? 0.5);
        const alpha = (s.baseAlpha ?? 0.2) * twinkle;

        // Apply parallax based on depth (disabled for reduced motion)
        const px = (s.x ?? 0) + parallaxX * (s.parallaxDepth ?? 0);
        const py = (s.y ?? 0) + parallaxY * (s.parallaxDepth ?? 0);

        // Wrap parallax
        const drawX = ((px % w) + w) % w;
        const drawY = ((py % h) + h) % h;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color ?? "#ffffff";
        ctx.beginPath();
        ctx.arc(drawX, drawY, s.r ?? 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw shooting stars (disabled for reduced motion)
      if (!prefersReducedMotion) {
        spawnShootingStar();

        // Defensive: ensure shootingStars is an array
        const ssArray = Array.isArray(shootingStars) ? shootingStars : [];
        for (let i = ssArray.length - 1; i >= 0; i--) {
          const ss = ssArray[i];
          if (!ss) continue;
          ss.life -= dt * 0.0015;

          if (ss.life <= 0) {
            shootingStars.splice(i, 1);
            continue;
          }

          // Update trail - defensive: ensure trail is an array
          const trail = Array.isArray(ss.trail) ? ss.trail : [];
          ss.trail = trail;
          trail.unshift({ x: ss.x, y: ss.y, life: 1 });
          if (trail.length > 30) trail.pop();

          ss.x += ss.vx ?? 0;
          ss.y += ss.vy ?? 0;

          // Draw trail with gradient fade
          ctx.lineCap = "round";
          for (let j = 0; j < trail.length; j++) {
            const t = trail[j];
            if (!t) continue;
            t.life -= dt * 0.003;
            const trailAlpha = (t.life ?? 0) * (1 - j / Math.max(1, trail.length)) * 0.8;
            const trailWidth = (1 - j / Math.max(1, trail.length)) * 3;

            ctx.globalAlpha = trailAlpha;
            ctx.strokeStyle = ss.color ?? "#ffffff";
            ctx.lineWidth = trailWidth;
            ctx.beginPath();
            ctx.moveTo(t.x ?? 0, t.y ?? 0);
            const nextIdx = Math.min(j + 1, trail.length - 1);
            const next = trail[nextIdx];
            ctx.lineTo(next?.x ?? 0, next?.y ?? 0);
            ctx.stroke();
          }

          // Draw head
          ctx.globalAlpha = ss.life ?? 0;
          ctx.fillStyle = ss.color ?? "#ffffff";
          ctx.beginPath();
          ctx.arc(ss.x ?? 0, ss.y ?? 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw planets - positioned relative to their anchor sections with scroll parallax
      // Defensive: ensure planets is an array
      const planetsArray = Array.isArray(planets) ? planets : [];
      const sortedPlanets = [...planetsArray].sort((a, b) => (b?.baseOrbitRadius ?? 0) - (a?.baseOrbitRadius ?? 0));

      for (const planet of sortedPlanets) {
        if (!planet) continue;
        // Update orbit position (elliptical)
        planet.orbitAngle += (planet.orbitSpeed ?? 0) * dt;

        // Elliptical orbit calculation
        const eccentricity = planet.orbitEccentricity ?? 0;
        const orbitX = Math.cos(planet.orbitAngle) * (planet.baseOrbitRadius ?? 0) * (1 + eccentricity * Math.cos(planet.orbitAngle * 2));
        const orbitY = Math.sin(planet.orbitAngle) * (planet.baseOrbitRadius ?? 0) * (1 - eccentricity * 0.5);

        // Anchor planet to its section's position in the viewport.
        // sectionOffset is 0 when the section is centered, negative when it has
        // scrolled above, positive when it is still below. Multiplying by a
        // parallax factor keeps each planet drifting smoothly with the scroll
        // (no hard pop-in at the viewport edge) while its own elliptical orbit
        // adds motion on top.
        const sectionEl = planet.sectionAnchor ? document.getElementById(planet.sectionAnchor) : null;
        const sectionRect = sectionEl ? sectionEl.getBoundingClientRect() : null;
        const sectionOffset = sectionRect
          ? sectionRect.top + sectionRect.height / 2 - h / 2
          : 0;

        const centerX = w / 2 + orbitX + parallaxX * 0.3;
        const centerY = h / 2 + sectionOffset * 0.4 + orbitY + parallaxY * 0.3;

        // Update rotation
        if (!prefersReducedMotion) {
          planet.rotation += (planet.rotationSpeed ?? 0) * dt;
        }

        // Draw moons first (behind planet) - defensive: ensure moons is an array
        const moons = Array.isArray(planet.moons) ? planet.moons : [];
        for (const moon of moons) {
          if (!moon) continue;
          if (!prefersReducedMotion) {
            moon.angle += (moon.speed ?? 0) * dt;
          }
          const mx = centerX + Math.cos(moon.angle ?? 0) * (moon.distance ?? 0);
          const my = centerY + Math.sin(moon.angle ?? 0) * (moon.distance ?? 0);

          // Moon glow
          const moonGlow = ctx.createRadialGradient(mx, my, 0, mx, my, (moon.radius ?? 0) * 2);
          moonGlow.addColorStop(0, (moon.color ?? "#ffffff") + "40");
          moonGlow.addColorStop(1, (moon.color ?? "#ffffff") + "00");
          ctx.fillStyle = moonGlow;
          ctx.beginPath();
          ctx.arc(mx, my, (moon.radius ?? 0) * 2, 0, Math.PI * 2);
          ctx.fill();

          // Moon body
          ctx.fillStyle = moon.color ?? "#ffffff";
          ctx.beginPath();
          ctx.arc(mx, my, moon.radius ?? 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw rings (Saturn)
        if (planet.hasRings && planet.rings) {
          if (!prefersReducedMotion) {
            planet.ringRotation += (planet.rings.rotationSpeed ?? 0) * dt;
          }

          ctx.save();
          ctx.translate(centerX, centerY);
          ctx.rotate(planet.ringRotation ?? 0);
          ctx.scale(1, 0.35); // Elliptical rings

          // Outer ring with gradient
          const ringGrad1 = ctx.createRadialGradient(0, 0, planet.rings.innerRadius ?? 0, 0, 0, planet.rings.outerRadius ?? 0);
          ringGrad1.addColorStop(0, planet.rings.ringColor1 ?? "transparent");
          ringGrad1.addColorStop(0.5, planet.rings.color ?? "transparent");
          ringGrad1.addColorStop(1, planet.rings.ringColor2 ?? "transparent");
          ctx.fillStyle = ringGrad1;
          ctx.beginPath();
          ctx.arc(0, 0, planet.rings.outerRadius ?? 0, 0, Math.PI * 2);
          ctx.arc(0, 0, planet.rings.innerRadius ?? 0, Math.PI * 2, 0, true);
          ctx.fill();

          ctx.restore();
        }

        // Planet glow
        const glowGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, (planet.radius ?? 0) * 1.8);
        const glowColorEnd = (planet.glowColor ?? "transparent").replace("0.3", "0").replace("0.35", "0").replace("0.2", "0");
        glowGrad.addColorStop(0, planet.glowColor ?? "transparent");
        glowGrad.addColorStop(1, glowColorEnd);
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, (planet.radius ?? 0) * 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Planet body with gradient
        const planetGrad = ctx.createRadialGradient(
          centerX - (planet.radius ?? 0) * 0.3, centerY - (planet.radius ?? 0) * 0.3, 0,
          centerX, centerY, planet.radius ?? 0
        );
        planetGrad.addColorStop(0, planet.baseColor ?? "#ffffff");
        planetGrad.addColorStop(0.5, planet.secondaryColor ?? "#ffffff");
        planetGrad.addColorStop(1, planet.secondaryColor ?? "#ffffff");
        ctx.fillStyle = planetGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, planet.radius ?? 0, 0, Math.PI * 2);
        ctx.fill();

        // Add surface detail (bands for gas giants, ice patterns for ice world)
        if (planet.type === "gas" || planet.type === "gas-dark") {
          // Atmospheric bands - rotating with planet
          for (let b = 0; b < 4; b++) {
            const bandY = centerY - (planet.radius ?? 0) * 0.6 + b * (planet.radius ?? 0) * 0.4;
            const bandHeight = (planet.radius ?? 0) * 0.15;
            const bandAlpha = 0.08 + b * 0.03;

            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, centerY, planet.radius ?? 0, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = planet.type === "gas" ? `rgba(255,255,255,${bandAlpha})` : `rgba(255,255,255,${bandAlpha * 0.5})`;
            // Rotate bands with planet rotation
            ctx.translate(centerX, centerY);
            ctx.rotate((planet.rotation ?? 0) * 0.5);
            ctx.fillRect(-(planet.radius ?? 0), bandY - centerY, (planet.radius ?? 0) * 2, bandHeight);
            ctx.restore();
          }
        } else if (planet.type === "ice") {
          // Ice cracks/crater highlights - rotating
          for (let c = 0; c < 3; c++) {
            const angle = (planet.rotation ?? 0) + c * 2.1;
            const cx = centerX + Math.cos(angle) * (planet.radius ?? 0) * 0.3;
            const cy = centerY + Math.sin(angle) * (planet.radius ?? 0) * 0.3;
            ctx.fillStyle = "rgba(255,255,255,0.15)";
            ctx.beginPath();
            ctx.arc(cx, cy, (planet.radius ?? 0) * 0.12, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (planet.type === "saturn") {
          // Saturn band
          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, planet.radius ?? 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          ctx.fillRect(centerX - (planet.radius ?? 0), centerY - (planet.radius ?? 0) * 0.2, (planet.radius ?? 0) * 2, (planet.radius ?? 0) * 0.4);
          ctx.restore();
        } else if (planet.type === "rocky") {
          // Craters
          for (let c = 0; c < 5; c++) {
            const angle = c * 1.2 + (planet.rotation ?? 0) * 0.5;
            const cx = centerX + Math.cos(angle) * (planet.radius ?? 0) * (0.2 + c * 0.1);
            const cy = centerY + Math.sin(angle) * (planet.radius ?? 0) * (0.2 + c * 0.1);
            ctx.fillStyle = "rgba(0,0,0,0.3)";
            ctx.beginPath();
            ctx.arc(cx, cy, (planet.radius ?? 0) * 0.08, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    let raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [canvasEnabled, isVisible, prefersReducedMotion, starfieldCount, isLowSpec]);

  if (!canvasEnabled) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" data-testid="starfield">
      <canvas ref={ref} className="absolute inset-0" />

      {/* Layered atmospheric gradients for depth */}
      <div className="absolute inset-0 pointer-events-none" style={{ willChange: "transform" }}>
        {/* Deep space gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#030509] via-[#05080D] to-[#080C14]" />

        {/* Cyan atmospheric glow - top left */}
        <div
          className="absolute -top-40 -left-40 w-[40rem] h-[40rem] rounded-full blur-[200px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,240,255,0.08) 0%, transparent 70%)",
            willChange: "transform",
          }}
        />

        {/* Purple atmospheric glow - top right */}
        <div
          className="absolute -top-40 -right-40 w-[40rem] h-[40rem] rounded-full blur-[200px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(168,85,247,0.06) 0%, transparent 70%)",
            willChange: "transform",
          }}
        />

        {/* Blue atmospheric glow - bottom */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[50rem] h-[30rem] rounded-full blur-[200px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(30,58,95,0.1) 0%, transparent 70%)",
            willChange: "transform",
          }}
        />

        {/* Subtle center glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[60rem] rounded-full blur-[300px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,240,255,0.02) 0%, transparent 60%)",
            willChange: "transform",
          }}
        />
      </div>
    </div>
  );
}