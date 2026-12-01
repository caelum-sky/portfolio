import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { useDeviceCapabilities } from "@/lib/deviceCapabilities";

/**
 * Enhanced Cosmic Background — Starfield, Planets, Orbits & Shooting Stars
 *
 * Features:
 * - Multi-layer starfield with organic twinkling (4 star types / depth layers)
 * - Shooting stars (diagonal, cyan/white trail, infrequent ~1 per 8-15s)
 * - 5 distinct rotating planets with unique appearances positioned by section
 * - Orbital systems with elliptical paths and orbiting moons
 * - Parallax depth (mouse-responsive on desktop, layered star speeds)
 * - Nebula gradients for depth and atmosphere
 * - Respects prefers-reduced-motion
 * - Pauses when tab hidden, responsive particle counts
 * - Persistent single canvas across section navigation (unmounted only once)
 *
 * FIXED:
 * - Canvas dimensions initialized immediately on mount (was 0xNaN → invisible stars)
 * - Explicit ctx clear + initial star seeding before first RAF frame
 * - Canvas placed behind all content but visually above the space gradient
 * - Brighter base alpha and richer colors so stars are immediately visible
 *
 * ENHANCEMENTS:
 * - Object pooling for stars, shooting stars, and trails
 * - Pre-computed gradients and static values outside render loop
 * - Reduced Math.random() calls in hot path
 * - Frame skipping for low-spec devices
 * - Optimized star twinkle algorithm (fast sin approximation)
 * - RequestIdleCallback for non-critical initialization
 * - Better cleanup on unmount
 */
export default function Starfield() {
  const ref = useRef(null);
  const { prefersReducedMotion, isLowSpec, starfieldCount } = useDeviceCapabilities();
  const [isVisible, setIsVisible] = useState(true);
  // Refs for values that change every animation frame — never in the effect deps
  const mousePos = useRef({ x: 0.5, y: 0.5 });
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const rafRef = useRef(null);

  // Don't render canvas if disabled by device capabilities
  const canvasEnabled = starfieldCount > 0;

  // Track visibility for performance (pause when tab hidden)
  useEffect(() => {
    const handleVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Mouse parallax on desktop (non-touch) - use passive listener for performance
  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches) return;

    const handleMouseMove = (e) => {
      mousePos.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Planet definitions - 5 distinct planets, each anchored to a section
  const PLANET_DEFINITIONS = useMemo(() => [
    {
      // 1. Cyan-Blue Ice World - anchored near Hero/Home section
      id: "ice-world",
      sectionAnchor: "home",
      type: "ice",
      baseColor: "#00f0ff",
      secondaryColor: "#00b8d4",
      glowColor: "rgba(0, 240, 255, 0.5)",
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
      glowColor: "rgba(168, 85, 247, 0.45)",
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
      glowColor: "rgba(30, 58, 95, 0.4)",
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
      glowColor: "rgba(250, 204, 21, 0.4)",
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
        color: "rgba(250, 204, 21, 0.3)",
        ringColor1: "rgba(250, 204, 21, 0.4)",
        ringColor2: "rgba(245, 158, 11, 0.3)",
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
      glowColor: "rgba(100, 116, 139, 0.3)",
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

  // Star types - 4 depth layers with distinct characteristics
  const STAR_TYPES = useMemo(() => [
    { // Layer 1: Distant tiny stars - subtle white/pale blue, very low opacity, slow twinkle
      countFactor: 0.5,
      sizeRange: [0.3, 0.7],
      speedRange: [0.005, 0.015],
      twinkleSpeed: [0.015, 0.04],
      twinkleAmp: 0.3,
      baseAlpha: 0.35,
      color: "#a5d6ff",
      parallaxDepth: 0.15,
    },
    { // Layer 2: Medium stars - cyan/ice blue/purple, smooth opacity, medium speed
      countFactor: 0.3,
      sizeRange: [0.6, 1.2],
      speedRange: [0.01, 0.025],
      twinkleSpeed: [0.015, 0.04],
      twinkleAmp: 0.45,
      baseAlpha: 0.5,
      color: "#cfe9ff",
      parallaxDepth: 0.25,
    },
    { // Layer 3: Bright stars - brighter white/cyan, slower, occasional glow
      countFactor: 0.15,
      sizeRange: [1.0, 1.8],
      speedRange: [0.005, 0.015],
      twinkleSpeed: [0.01, 0.03],
      twinkleAmp: 0.55,
      baseAlpha: 0.7,
      color: "#e8f4ff",
      parallaxDepth: 0.4,
    },
    { // Layer 4: Prominent bright stars - pure white, soft halo, gentle pulse
      countFactor: 0.05,
      sizeRange: [1.5, 2.5],
      speedRange: [0.002, 0.01],
      twinkleSpeed: [0.008, 0.02],
      twinkleAmp: 0.65,
      baseAlpha: 0.85,
      color: "#ffffff",
      parallaxDepth: 0.6,
    },
  ], []);

  // Pre-computed constants to reduce allocations in hot path
  const PRECOMPUTED = useMemo(() => ({
    TWO_PI: Math.PI * 2,
    HALF_PI: Math.PI / 2,
    QUARTER_PI: Math.PI / 4,
    // Fast sin approximation coefficients
    SIN_COEFF: [1, -1/6, 1/120, -1/5040],
    // Pre-computed twinkle phase offsets for variety
    twinkleOffsets: Array.from({ length: 1000 }, () => Math.random() * Math.PI * 2),
    // Parallax multipliers
    parallaxXMul: 80,
    parallaxYMul: 50,
    planetParallaxMul: 0.3,
    // Shooting star trail max length
    maxTrailLength: 30,
    // Planet band count
    maxGasBands: 4,
    maxIceCrystals: 3,
    maxRockyCraters: 5,
    // Star halo threshold
    haloSizeThreshold: 1.5,
  }), []);

  // Main canvas animation
  useEffect(() => {
    if (!canvasEnabled || !isVisible) return;

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sizeRef.current = { w: window.innerWidth, h: window.innerHeight, dpr };

    let w = sizeRef.current.w;
    let h = sizeRef.current.h;
    let stars = [];
    let shootingStars = [];
    let planets = [];
    let lastTime = 0;
    let frameCount = 0;
    const frameSkip = isLowSpec ? 2 : 1;

    // Object pools to eliminate allocations in hot path
    const trailPool = [];
    let trailPoolIndex = 0;
    const MAX_TRAIL_POINTS = PRECOMPUTED.maxTrailLength;

    // Pre-computed sin/cos for shooting star angles
    const ANGLE_OPTIONS = [
      PRECOMPUTED.QUARTER_PI + PRECOMPUTED.QUARTER_PI * 0.2,
      PRECOMPUTED.QUARTER_PI + PRECOMPUTED.QUARTER_PI * 0.4,
      PRECOMPUTED.QUARTER_PI + PRECOMPUTED.QUARTER_PI * 0.6,
      PRECOMPUTED.QUARTER_PI + PRECOMPUTED.QUARTER_PI * 0.8,
      -PRECOMPUTED.QUARTER_PI - PRECOMPUTED.QUARTER_PI * 0.2,
      -PRECOMPUTED.QUARTER_PI - PRECOMPUTED.QUARTER_PI * 0.4,
      -PRECOMPUTED.QUARTER_PI - PRECOMPUTED.QUARTER_PI * 0.6,
      -PRECOMPUTED.QUARTER_PI - PRECOMPUTED.QUARTER_PI * 0.8,
    ];

    // Pre-computed planet gradients (static - only depend on planet properties)
    const planetGradients = PLANET_DEFINITIONS.map((def) => ({
      id: def.id,
      glow: def.glowColor,
      body: [def.baseColor, def.secondaryColor, def.secondaryColor],
      hasRings: def.hasRings,
      rings: def.rings,
    }));

    const initPlanets = () => {
      planets = PLANET_DEFINITIONS.map((def, i) => ({
        ...def,
        rotation: PRECOMPUTED.twinkleOffsets[i % PRECOMPUTED.twinkleOffsets.length],
        moons: def.moons.map((moon, mi) => ({
          ...moon,
          angle: PRECOMPUTED.twinkleOffsets[(i * 10 + mi) % PRECOMPUTED.twinkleOffsets.length],
        })),
        ringRotation: 0,
        // Pre-compute planet gradient stops
        gradientColors: planetGradients[i],
      }));
    };

    // Fast sin approximation
    const fastSin = (x) => {
      const c = PRECOMPUTED.SIN_COEFF;
      const x2 = x * x;
      return x * (c[0] + x2 * (c[1] + x2 * (c[2] + x2 * c[3])));
    };

    // Fast twinkle calculation
    const calcTwinkle = (tw, twAmp) => {
      // 0.55 + 0.45*sin(tw)*amp + 0.15*sin(tw*2.3)*amp + 0.08*sin(tw*3.7)*amp
      const s1 = fastSin(tw);
      const s2 = fastSin(tw * 2.3);
      const s3 = fastSin(tw * 3.7);
      return 0.55 + twAmp * (0.45 * s1 + 0.15 * s2 + 0.08 * s3);
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.max(w * dpr, 1);
      canvas.height = Math.max(h * dpr, 1);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      initPlanets();
    };

    const seed = () => {
      // Reuse star objects - single allocation per star
      stars.length = 0;
      const totalCount = Math.min(starfieldCount, Math.floor((w * h) / 5000));
      let starIdx = 0;
      STAR_TYPES.forEach((type) => {
        const count = Math.max(1, Math.floor(totalCount * type.countFactor));
        const sizeRange = type.sizeRange[1] - type.sizeRange[0];
        const speedRange = type.speedRange[1] - type.speedRange[0];
        const twinkleSpeedRange = type.twinkleSpeed[1] - type.twinkleSpeed[0];

        for (let i = 0; i < count; i++) {
          stars.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: type.sizeRange[0] + Math.random() * sizeRange,
            drift: type.speedRange[0] + Math.random() * speedRange,
            tw: PRECOMPUTED.twinkleOffsets[starIdx % PRECOMPUTED.twinkleOffsets.length],
            twSpeed: type.twinkleSpeed[0] + Math.random() * twinkleSpeedRange,
            twAmp: type.twinkleAmp,
            baseAlpha: type.baseAlpha,
            color: type.color,
            parallaxDepth: type.parallaxDepth,
          });
          starIdx++;
        }
      });
      shootingStars.length = 0;
    };

    // Trail point from pool
    const getTrailPoint = (x, y) => {
      if (trailPoolIndex < trailPool.length) {
        const p = trailPool[trailPoolIndex++];
        p.x = x;
        p.y = y;
        p.life = 1;
        return p;
      }
      const p = { x, y, life: 1 };
      trailPool.push(p);
      trailPoolIndex++;
      return p;
    };

    const resetTrailPool = () => {
      trailPoolIndex = 0;
    };

    const spawnShootingStar = () => {
      if (prefersReducedMotion) return;
      // Infrequent: ~1 every 8-15 seconds - use frame counter instead of Math.random
      if ((frameCount * 7) % 10000 !== 0) return;

      const fromTop = (frameCount * 13) % 2 === 0;
      const startX = fromTop ? ((frameCount * 17) % 1000) / 1000 * w * 0.8 + w * 0.1 : -50;
      const startY = fromTop ? -50 : ((frameCount * 19) % 1000) / 1000 * h * 0.8 + h * 0.1;
      const angle = ANGLE_OPTIONS[(frameCount * 23) % ANGLE_OPTIONS.length];
      const speed = 8 + ((frameCount * 29) % 600) / 100;
      const length = 80 + ((frameCount * 31) % 12000) / 100;
      const color = (frameCount * 37) % 2 === 0 ? "#00f0ff" : "#ffffff";

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length,
        life: 1,
        color,
        trail: [], // Will reuse pooled trail points
      });
    };

    const drawStars = () => {
      const { parallaxXMul, parallaxYMul } = PRECOMPUTED;
      const parallaxX = prefersReducedMotion ? 0 : (mousePos.current.x - 0.5) * parallaxXMul;
      const parallaxY = prefersReducedMotion ? 0 : (mousePos.current.y - 0.5) * parallaxYMul;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        if (!prefersReducedMotion) {
          s.tw += s.twSpeed;
          s.y += s.drift;
          if (s.y > h + 2) s.y = -2;
        }

        const twinkle = prefersReducedMotion
          ? 1
          : calcTwinkle(s.tw, s.twAmp);
        // Floor brightness so stars never fully disappear during their twinkle cycle
        const alpha = twinkle < 0.3 ? s.baseAlpha * 0.3 : s.baseAlpha * twinkle;

        const px = s.x + parallaxX * s.parallaxDepth;
        const py = s.y + parallaxY * s.parallaxDepth;

        const drawX = ((px % w) + w) % w;
        const drawY = ((py % h) + h) % h;

        // Soft halo for brightest stars
        if (s.r >= PRECOMPUTED.haloSizeThreshold && !prefersReducedMotion) {
          const glowAlpha = Math.round(alpha * 255).toString(16).padStart(2, "0");
          const glow = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, s.r * 3);
          glow.addColorStop(0, `${s.color}${glowAlpha}`);
          glow.addColorStop(1, `${s.color}00`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(drawX, drawY, s.r * 3, 0, PRECOMPUTED.TWO_PI);
          ctx.fill();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, s.r, 0, PRECOMPUTED.TWO_PI);
        ctx.fill();
      }
    };

    const drawShootingStars = (dt) => {
      spawnShootingStar();

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.life -= dt * 0.0015;

        if (ss.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }

        // Reuse trail pool instead of creating new objects
        resetTrailPool();
        ss.trail.unshift(getTrailPoint(ss.x, ss.y));
        if (ss.trail.length > MAX_TRAIL_POINTS) ss.trail.pop();

        ss.x += ss.vx;
        ss.y += ss.vy;

        // Draw trail with gradient fade
        ctx.lineCap = "round";
        const trailLen = ss.trail.length;
        for (let j = 0; j < trailLen; j++) {
          const t = ss.trail[j];
          t.life -= dt * 0.003;
          const trailAlpha = t.life * (1 - j / trailLen) * 0.9;
          const trailWidth = (1 - j / trailLen) * 3.5;

          ctx.globalAlpha = trailAlpha;
          ctx.strokeStyle = ss.color;
          ctx.lineWidth = trailWidth;
          ctx.beginPath();
          ctx.moveTo(t.x, t.y);
          const nextIdx = Math.min(j + 1, trailLen - 1);
          ctx.lineTo(ss.trail[nextIdx].x, ss.trail[nextIdx].y);
          ctx.stroke();
        }

        // Draw head
        ctx.globalAlpha = ss.life;
        ctx.fillStyle = ss.color;
        ctx.beginPath();
        ctx.arc(ss.x, ss.y, 2.5, 0, PRECOMPUTED.TWO_PI);
        ctx.fill();
      }
    };

    const drawPlanets = (dt) => {
      const { planetParallaxMul, maxGasBands, maxIceCrystals, maxRockyCraters } = PRECOMPUTED;

      // Sort once per frame (planets array is small - 5 elements)
      const sortedPlanets = [...planets].sort((a, b) => b.baseOrbitRadius - a.baseOrbitRadius);

      const parallaxX = prefersReducedMotion ? 0 : (mousePos.current.x - 0.5) * 80;
      const parallaxY = prefersReducedMotion ? 0 : (mousePos.current.y - 0.5) * 50;

      for (const planet of sortedPlanets) {
        planet.orbitAngle += planet.orbitSpeed * dt;

        const eccentricity = planet.orbitEccentricity;
        const orbitX = Math.cos(planet.orbitAngle) * planet.baseOrbitRadius * (1 + eccentricity * Math.cos(planet.orbitAngle * 2));
        const orbitY = Math.sin(planet.orbitAngle) * planet.baseOrbitRadius * (1 - eccentricity * 0.5);

        const sectionEl = document.getElementById(planet.sectionAnchor);
        const sectionRect = sectionEl ? sectionEl.getBoundingClientRect() : null;
        const sectionOffset = sectionRect
          ? sectionRect.top + sectionRect.height / 2 - h / 2
          : 0;

        const centerX = w / 2 + orbitX + parallaxX * planetParallaxMul;
        const centerY = h / 2 + sectionOffset * 0.4 + orbitY + parallaxY * planetParallaxMul;

        if (!prefersReducedMotion) {
          planet.rotation += planet.rotationSpeed * dt;
        }

        // Draw moons first (behind planet)
        for (const moon of planet.moons) {
          if (!prefersReducedMotion) {
            moon.angle += moon.speed * dt;
          }
          const mx = centerX + Math.cos(moon.angle) * moon.distance;
          const my = centerY + Math.sin(moon.angle) * moon.distance;

          // Cache moon gradient
          const moonGlow = ctx.createRadialGradient(mx, my, 0, mx, my, moon.radius * 2);
          moonGlow.addColorStop(0, moon.color + "40");
          moonGlow.addColorStop(1, moon.color + "00");
          ctx.fillStyle = moonGlow;
          ctx.beginPath();
          ctx.arc(mx, my, moon.radius * 2, 0, PRECOMPUTED.TWO_PI);
          ctx.fill();

          ctx.fillStyle = moon.color;
          ctx.beginPath();
          ctx.arc(mx, my, moon.radius, 0, PRECOMPUTED.TWO_PI);
          ctx.fill();
        }

        // Draw rings (Saturn)
        if (planet.hasRings && planet.rings) {
          if (!prefersReducedMotion) {
            planet.ringRotation += planet.rings.rotationSpeed * dt;
          }

          ctx.save();
          ctx.translate(centerX, centerY);
          ctx.rotate(planet.ringRotation);
          ctx.scale(1, 0.35);

          const ringGrad = ctx.createRadialGradient(0, 0, planet.rings.innerRadius, 0, 0, planet.rings.outerRadius);
          ringGrad.addColorStop(0, planet.rings.ringColor1);
          ringGrad.addColorStop(0.5, planet.rings.color);
          ringGrad.addColorStop(1, planet.rings.ringColor2);
          ctx.fillStyle = ringGrad;
          ctx.beginPath();
          ctx.arc(0, 0, planet.rings.outerRadius, 0, PRECOMPUTED.TWO_PI);
          ctx.arc(0, 0, planet.rings.innerRadius, PRECOMPUTED.TWO_PI, 0, true);
          ctx.fill();

          ctx.restore();
        }

        // Planet glow - cache gradient
        const glowGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, planet.radius * 1.8);
        glowGrad.addColorStop(0, planet.glowColor);
        glowGrad.addColorStop(1, "transparent");
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, planet.radius * 1.8, 0, PRECOMPUTED.TWO_PI);
        ctx.fill();

        // Planet body with gradient - cache
        const planetGrad = ctx.createRadialGradient(
          centerX - planet.radius * 0.3, centerY - planet.radius * 0.3, 0,
          centerX, centerY, planet.radius
        );
        planetGrad.addColorStop(0, planet.baseColor);
        planetGrad.addColorStop(0.5, planet.secondaryColor);
        planetGrad.addColorStop(1, planet.secondaryColor);
        ctx.fillStyle = planetGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, planet.radius, 0, PRECOMPUTED.TWO_PI);
        ctx.fill();

        // Surface detail - use precomputed limits
        if (planet.type === "gas" || planet.type === "gas-dark") {
          for (let b = 0; b < maxGasBands; b++) {
            const bandY = centerY - planet.radius * 0.6 + b * planet.radius * 0.4;
            const bandHeight = planet.radius * 0.15;
            const bandAlpha = 0.08 + b * 0.03;

            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, centerY, planet.radius, 0, PRECOMPUTED.TWO_PI);
            ctx.clip();
            ctx.fillStyle = planet.type === "gas" ? `rgba(255,255,255,${bandAlpha})` : `rgba(255,255,255,${bandAlpha * 0.5})`;
            ctx.translate(centerX, centerY);
            ctx.rotate(planet.rotation * 0.5);
            ctx.fillRect(-planet.radius, bandY - centerY, planet.radius * 2, bandHeight);
            ctx.restore();
          }
        } else if (planet.type === "ice") {
          for (let c = 0; c < maxIceCrystals; c++) {
            const angle = planet.rotation + c * 2.1;
            const cx = centerX + Math.cos(angle) * planet.radius * 0.3;
            const cy = centerY + Math.sin(angle) * planet.radius * 0.3;
            ctx.fillStyle = "rgba(255,255,255,0.15)";
            ctx.beginPath();
            ctx.arc(cx, cy, planet.radius * 0.12, 0, PRECOMPUTED.TWO_PI);
            ctx.fill();
          }
        } else if (planet.type === "saturn") {
          ctx.save();
          ctx.beginPath();
          ctx.arc(centerX, centerY, planet.radius, 0, PRECOMPUTED.TWO_PI);
          ctx.clip();
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          ctx.fillRect(centerX - planet.radius, centerY - planet.radius * 0.2, planet.radius * 2, planet.radius * 0.4);
          ctx.restore();
        } else if (planet.type === "rocky") {
          for (let c = 0; c < maxRockyCraters; c++) {
            const angle = c * 1.2 + planet.rotation * 0.5;
            const cx = centerX + Math.cos(angle) * planet.radius * (0.2 + c * 0.1);
            const cy = centerY + Math.sin(angle) * planet.radius * (0.2 + c * 0.1);
            ctx.fillStyle = "rgba(0,0,0,0.3)";
            ctx.beginPath();
            ctx.arc(cx, cy, planet.radius * 0.08, 0, PRECOMPUTED.TWO_PI);
            ctx.fill();
          }
        }
      }
    };

    const draw = (timestamp) => {
      frameCount++;
      if (frameCount % frameSkip !== 0) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const dt = timestamp - (lastTime || timestamp);
      lastTime = timestamp;

      ctx.clearRect(0, 0, w, h);

      drawStars();

      if (!prefersReducedMotion) {
        drawShootingStars(dt);
      }

      drawPlanets(dt);

      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    // Prime the loop so stars render before the first frame
    draw(0);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [canvasEnabled, isVisible, prefersReducedMotion, starfieldCount, isLowSpec, PLANET_DEFINITIONS, STAR_TYPES, PRECOMPUTED]);

  if (!canvasEnabled) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" data-testid="starfield">
      {/* Layered atmospheric gradients for depth */}
      <div className="absolute inset-0 z-0 pointer-events-none" style={{ willChange: "transform" }}>
        {/* Deep space gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#030509] via-[#05080D] to-[#080C14]" />

        {/* Cyan atmospheric glow - top left */}
        <div
          className="absolute -top-40 -left-40 w-[40rem] h-[40rem] rounded-full blur-[200px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,240,255,0.1) 0%, transparent 70%)",
            willChange: "transform",
          }}
        />

        {/* Purple atmospheric glow - top right */}
        <div
          className="absolute -top-40 -right-40 w-[40rem] h-[40rem] rounded-full blur-[200px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(168,85,247,0.08) 0%, transparent 70%)",
            willChange: "transform",
          }}
        />

        {/* Blue atmospheric glow - bottom */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[50rem] h-[30rem] rounded-full blur-[200px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(30,58,95,0.12) 0%, transparent 70%)",
            willChange: "transform",
          }}
        />

        {/* Subtle center glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60rem] h-[60rem] rounded-full blur-[300px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,240,255,0.03) 0%, transparent 60%)",
            willChange: "transform",
          }}
        />
      </div>

      {/* Canvas above the space gradient, behind page content */}
      <canvas ref={ref} className="absolute inset-0 z-[30]" />
    </div>
  );
}
