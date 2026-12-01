import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { FileDown, Terminal, Rocket, Code, ArrowRight, Sparkles } from "lucide-react";
import { GREETINGS, CHIPS, PROFILE_IMG } from "../../data/portfolio";
import ParticleSystem from "./ParticleSystem";
import { useScrollTrigger, useReducedMotion } from "./ScrollTrigger";

const API = (import.meta.env.VITE_BACKEND_URL || "") + "/api";

const EASE = [0.22, 1, 0.36, 1];

// Pre-computed constants
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);
const MOUSE_SPRING_CONFIG = { stiffness: 60, damping: 18 };
const ROT_X_RANGE = [-0.5, 0.5];
const ROT_Y_RANGE = [7, -7];
const TX_RANGE = [-14, 14];
const TY_RANGE = [-10, 10];
const PARTICLE_COUNT = 60;
const PARTICLE_COLOR = "rgba(0, 240, 255, 0.3)";
const PARTICLE_SIZE_RANGE = [1, 3];
const PARTICLE_SPEED_RANGE = [0.05, 0.3];
const PARTICLE_INTERACTION_RADIUS = 200;

// Memoized transition configs for reduced-motion compliance
const REDUCED_TRANSITION = { duration: 0.01 };
const MASK_LINE_TRANSITION = { duration: 0.8, ease: EASE };
const CONTENT_ENTRANCE_TRANSITION = { delay: 0.7, duration: 0.7, ease: EASE };
const TERMINAL_LINE_TRANSITION = { duration: 0.4, ease: EASE };
const MOBILE_TERMINAL_TRANSITION = { delay: 1.1, duration: 0.7, ease: EASE };
const GREETING_ROTATOR_TRANSITION = { duration: 0.35, ease: EASE };
const SCROLL_HINT_TRANSITION = { delay: 2 };
const CODE_EDITOR_LINE_TRANSITION = { duration: 0.3 };
const CODE_EDITOR_INITIAL_DELAY = 1.2;

const MaskLine = ({ show, delay, children, className = "", reducedMotion }) => (
  <div className="overflow-hidden">
    <motion.div
      initial={reducedMotion ? {} : { y: "115%" }}
      animate={show ? { y: 0 } : {}}
      transition={reducedMotion ? REDUCED_TRANSITION : { delay, ...MASK_LINE_TRANSITION }}
      className={className}
    >
      {children}
    </motion.div>
  </div>
);

const TERMINAL_LINES = [
  { k: '"name"', v: '"John Symaiah M. Dagooc"' },
  { k: '"role"', v: '"Full-Stack & AI Developer"' },
  { k: '"status"', v: '"BSIT Graduate · 2026"' },
  { k: '"stack"', v: '["Laravel", "React", "Firebase"]' },
  { k: '"ai"', v: '["PyTorch", "HuggingFace"]' },
  { k: '"certs"', v: '["CCNA ITN", "CCNA SRWE"]' },
  { k: '"vibe"', v: '"ship fast, ship clean"' },
];

function GreetingRotator({ show, reducedMotion }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!show) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % GREETINGS.length), 2600);
    return () => clearInterval(t);
  }, [show]);
  return (
    <div
      data-testid="greeting-rotator"
      className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/5 px-4 py-1.5 font-mono2 text-xs sm:text-sm text-cyan-300 tracking-widest h-9 overflow-hidden"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
      <AnimatePresence mode="wait">
        <motion.span
          key={GREETINGS[idx]}
          initial={reducedMotion ? {} : { y: 16, opacity: 0 }}
          animate={reducedMotion ? {} : { y: 0, opacity: 1 }}
          exit={reducedMotion ? {} : { y: -16, opacity: 0 }}
          transition={reducedMotion ? REDUCED_TRANSITION : GREETING_ROTATOR_TRANSITION}
        >
          {GREETINGS[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function CircuitBoard() {
  return (
    <svg
      data-testid="circuit-board"
      viewBox="0 0 520 640"
      className="absolute inset-0 w-full h-full opacity-60"
      aria-hidden="true"
    >
      <path className="trace flow" d="M10,70 H190 V210 H360 V60 H510" />
      <path className="trace" d="M30,330 H170 V430 H310 V570 H500" />
      <path className="trace alt" d="M500,120 H370 V260 H210 V350" />
      <path className="trace alt flow" d="M60,610 H230 V500 H410" />
      <path className="trace" d="M10,470 H130 V540 H270" />
      {[
        [190, 70, 0], [190, 210, 0], [360, 210, 1], [170, 330, 0], [170, 430, 0],
        [310, 430, 1], [370, 120, 1], [370, 260, 1], [230, 610, 0], [230, 500, 0],
        [130, 470, 0], [130, 540, 0],
      ].map(([cx, cy, alt]) => (
        <circle key={`${cx}-${cy}`} className={`node ${alt ? "alt" : ""}`} cx={cx} cy={cy} r="3" />
      ))}
    </svg>
  );
}

function TerminalCard({ show, compact = false, reducedMotion }) {
  return (
    <div
      data-testid="hero-terminal"
      className="relative glass border border-cyan-500/25 rounded-xl overflow-hidden shadow-[0_0_60px_rgba(0,114,255,0.15)]"
    >
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-white/[0.03]">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        <span className="ml-2 font-mono2 text-[11px] text-slate-500">~/john-dagooc — bash</span>
      </div>
      <div className={`${compact ? "p-3.5" : "p-5"} font-mono2 text-[11px] sm:text-[12px] leading-relaxed`}>
        <div className="text-slate-300">
          <span className="text-cyan-400">❯</span> cat profile.json
        </div>
        <div className="text-slate-500">{"{"}</div>
        {TERMINAL_LINES.map((l, i) => (
          <motion.div
            key={l.k}
            initial={reducedMotion ? {} : { opacity: 0, x: -8 }}
            animate={show ? (reducedMotion ? { opacity: 1, x: 0 } : { opacity: 1, x: 0 }) : {}}
            transition={reducedMotion ? REDUCED_TRANSITION : { delay: 1.6 + i * 0.16, ...TERMINAL_LINE_TRANSITION }}
            className="pl-3 sm:pl-4"
          >
            <span className="text-purple-300">{l.k}</span>
            <span className="text-slate-500">: </span>
            <span className="text-cyan-200 break-all">{l.v}</span>
            <span className="text-slate-500">,</span>
          </motion.div>
        ))}
        <div className="text-slate-500">{"}"}</div>
        <div className="text-slate-300 mt-1">
          <span className="text-cyan-400">❯</span>{" "}
          <span className="inline-block w-2 h-4 bg-cyan-300 align-middle t-cursor" />
        </div>
      </div>
    </div>
  );
}

/**
 * FloatingTechBadge - animated badge with glow effect
 */
function FloatingTechBadge({ children, className = "", delay = 0, color = "cyan" }) {
  const reducedMotion = useReducedMotion();
  const colors = {
    cyan: "border-cyan-400/30 text-cyan-200",
    red: "border-red-400/30 text-red-300",
    emerald: "border-emerald-400/30 text-emerald-300",
    purple: "border-purple-400/30 text-purple-300",
    gold: "border-yellow-400/30 text-yellow-300",
  };

  return (
    <motion.span
      animate={reducedMotion ? {} : { y: [0, -8, 0] }}
      transition={reducedMotion ? REDUCED_TRANSITION : { duration: 4 + Math.random() * 2, repeat: Infinity, ease: "easeInOut", delay }}
      className={`glass ${colors[color]} rounded-full px-3 py-1.5 font-mono2 text-[10px] ${className}`}
      style={{ willChange: "transform" }}
    >
      {children}
    </motion.span>
  );
}

export default function Hero({ entered, onNavigate, onAsk }) {
  const [imgOk, setImgOk] = useState(true);
  const [profileImg, setProfileImg] = useState(PROFILE_IMG);
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  // Fetch latest uploaded profile photo
  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/files/latest`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.photo_url) {
          setProfileImg(data.photo_url);
        }
      })
      .catch(() => {}); // Silently fall back to default
    return () => { cancelled = true; };
  }, []);

  // Mouse parallax for desktop 3D card - memoized to prevent re-creation
  const mx = useMemo(() => useMotionValue(0), []);
  const my = useMemo(() => useMotionValue(0), []);
  const sx = useMemo(() => useSpring(mx, MOUSE_SPRING_CONFIG), [mx]);
  const sy = useMemo(() => useSpring(my, MOUSE_SPRING_CONFIG), [my]);
  const rotX = useMemo(() => useTransform(sy, ROT_X_RANGE, ROT_Y_RANGE), [sy]);
  const rotY = useMemo(() => useTransform(sx, ROT_X_RANGE, [-9, 9]), [sx]);
  const tx = useMemo(() => useTransform(sx, ROT_X_RANGE, TX_RANGE), [sx]);
  const ty = useMemo(() => useTransform(sy, ROT_X_RANGE, TY_RANGE), [sy]);

  const onMouseMove = useCallback((e) => {
    if (reducedMotion) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [mx, my, reducedMotion]);

  // Scroll-triggered progress for parallax elements
  const { ref: heroContentRef, progress: contentProgress } = useScrollTrigger({
    threshold: THRESHOLDS,
    triggerOnce: false,
  });

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={onMouseMove}
      className="relative min-h-screen flex items-center pt-20 pb-16 overflow-hidden"
      data-testid="hero-section"
    >
      {/* Particle System - ambient background */}
      <ParticleSystem
        particleCount={60}
        color="rgba(0, 240, 255, 0.3)"
        sizeRange={[1, 3]}
        speedRange={[0.05, 0.3]}
        interactionRadius={200}
      />

      {/* Mobile ambient glows */}
      <div className="absolute top-1/4 left-0 w-72 h-72 rounded-full bg-cyan-500/8 blur-[100px] pointer-events-none lg:hidden" />
      <div className="absolute bottom-1/4 right-0 w-72 h-72 rounded-full bg-purple-500/8 blur-[100px] pointer-events-none lg:hidden" />

      <div className="max-w-6xl mx-auto px-4 sm:px-5 w-full grid lg:grid-cols-2 gap-10 lg:gap-14 items-center relative z-10">
        {/* LEFT: main content */}
        <div ref={heroContentRef}>
          <MaskLine show={entered} delay={0.15} reducedMotion={reducedMotion}>
            <GreetingRotator show={entered} reducedMotion={reducedMotion} />
          </MaskLine>

          <div className="mt-5 sm:mt-6">
            <MaskLine show={entered} delay={0.3} reducedMotion={reducedMotion}>
              <h1
                data-testid="hero-name"
                className="font-display text-[2.2rem] sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.04] text-white"
              >
                John Symaiah
              </h1>
            </MaskLine>
            <MaskLine show={entered} delay={0.42} reducedMotion={reducedMotion}>
              <h1 className="font-display text-[2.2rem] sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.04]">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 text-glow">
                  M. Dagooc.
                </span>
              </h1>
            </MaskLine>
            <MaskLine show={entered} delay={0.54} reducedMotion={reducedMotion}>
              <p
                data-testid="hero-tagline"
                className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-slate-500 mt-2 sm:mt-3"
              >
                I build things.
              </p>
            </MaskLine>
          </div>

          <motion.div
            initial={reducedMotion ? {} : { opacity: 0, y: 24 }}
            animate={entered ? (reducedMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }) : {}}
            transition={reducedMotion ? REDUCED_TRANSITION : CONTENT_ENTRANCE_TRANSITION}
          >
            <div className="flex items-center gap-3 sm:gap-4 mt-6 sm:mt-7">
              {imgOk ? (
                <img
                  src={profileImg}
                  alt="John Symaiah M. Dagooc"
                  data-testid="hero-profile-picture"
                  onError={() => setImgOk(false)}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-cyan-400/50 shadow-[0_0_25px_rgba(0,240,255,0.35)] shrink-0"
                />
              ) : (
                <div
                  data-testid="hero-profile-picture"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-cyan-400/50 bg-gradient-to-br from-cyan-500/30 to-purple-600/30 flex items-center justify-center shadow-[0_0_25px_rgba(0,240,255,0.35)] shrink-0"
                >
                  <Rocket className="w-6 h-6 text-cyan-300" />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-semibold text-slate-200 truncate">Full-Stack & AI Developer</span>
                <span className="font-mono2 text-[10px] sm:text-xs text-slate-500 truncate">
                  BSIT Graduate · Bukidnon State University
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 mt-4 sm:mt-5 rounded-full border border-emerald-400/30 bg-emerald-400/5 px-3.5 py-1.5">
              <span className="status-dot" />
              <span className="font-mono2 text-[10px] sm:text-[11px] tracking-widest uppercase text-emerald-300">
                Open to opportunities
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-4 sm:mt-5">
              {CHIPS.map((c, i) => (
                <span
                  key={c}
                  data-testid={`hero-chip-${i}`}
                  className={`rounded-full border px-2.5 sm:px-3 py-1 font-mono2 text-[10px] sm:text-[11px] tracking-wide ${
                    i === 0
                      ? "border-yellow-400/50 text-yellow-300 bg-yellow-400/10"
                      : "border-cyan-400/25 text-slate-300 bg-white/[0.03]"
                  }`}
                >
                  {c}
                </span>
              ))}
            </div>

            <p className="text-slate-400 text-sm sm:text-base leading-relaxed mt-5 sm:mt-6 max-w-xl">
              Fresh BSIT graduate from Bukidnon State University who ships production systems end to
              end — a student information system, a construction & trades marketplace, a university
              fleet-management platform, and a multi-role booking marketplace — across React, Node.js,
              Firebase, and Laravel, backed by two Cisco CCNA certifications.
            </p>
            <p className="font-mono2 text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.25em] text-slate-600 uppercase mt-3">
              Banking · Healthcare · Construction Mgmt · AI Systems
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-6 sm:mt-8">
              {/* Primary CTA: View Projects */}
              <button
                data-testid="view-projects-button"
                onClick={() => onNavigate("projects")}
                className="group inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 px-5 sm:px-7 py-2.5 sm:py-3 font-mono2 text-xs sm:text-sm font-bold tracking-wide text-[#05080D] shadow-[0_0_30px_rgba(0,240,255,0.35)] transition-shadow hover:shadow-[0_0_45px_rgba(0,240,255,0.55)] active:scale-95 touch-action-manipulation touch-target"
              >
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1" />
                View Projects
              </button>
              {/* Secondary CTA: Ask My AI / Contact Me */}
              <button
                data-testid="ask-ai-button"
                onClick={onAsk}
                className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full border border-purple-400/50 bg-purple-400/10 px-5 sm:px-7 py-2.5 sm:py-3 font-mono2 text-xs sm:text-sm font-bold tracking-wide text-purple-200 transition-colors hover:bg-purple-400/20 active:scale-95 touch-action-manipulation touch-target"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Ask My AI / Contact Me
              </button>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: desktop full terminal with circuit + mobile compact terminal */}
        {/* Desktop only: full 3D card with circuit board, orbs, floating badges, code editor */}
        <motion.div
          initial={reducedMotion ? {} : { opacity: 0, scale: 0.94 }}
          animate={entered ? (reducedMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1 }) : {}}
          transition={reducedMotion ? { duration: 0.01 } : { delay: 0.9, duration: 0.9, ease: EASE }}
          className="relative hidden lg:block"
          style={{ perspective: 1000 }}
        >
          <motion.div
            style={reducedMotion ? {} : { rotateX: rotX, rotateY: rotY, x: tx, y: ty }}
            className="relative"
          >
            <div className="relative aspect-[5/6] max-h-[620px]">
              <CircuitBoard />
              <div className="planet-orb orb-1" />
              <div className="planet-orb orb-2" />
              <div className="planet-orb orb-3" />
              <div className="absolute inset-x-6 top-1/2 -translate-y-1/2">
                <TerminalCard show={entered} reducedMotion={reducedMotion} />
              </div>

              {/* Floating code editor window */}
              <motion.div
                animate={reducedMotion ? {} : { y: [0, -8, 0], rotate: [0, 1, -1, 0] }}
                transition={reducedMotion ? REDUCED_TRANSITION : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-8 right-4 glass border border-cyan-500/20 rounded-xl overflow-hidden pointer-events-none"
                style={{ width: 280, zIndex: 10, willChange: "transform" }}
              >
                <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/5 bg-white/[0.03]">
                  <span className="w-2 h-2 rounded-full bg-red-500/80" />
                  <span className="w-2 h-2 rounded-full bg-yellow-500/80" />
                  <span className="w-2 h-2 rounded-full bg-green-500/80" />
                  <span className="ml-2 font-mono2 text-[9px] text-slate-500">portfolio.js</span>
                </div>
                <div className="p-3 font-mono2 text-[10px] leading-relaxed">
                  <div className="text-slate-400 space-y-0.5">
                    <motion.div initial={reducedMotion ? {} : { opacity: 0, x: -10 }} animate={reducedMotion ? {} : { opacity: 1, x: 0 }} transition={reducedMotion ? REDUCED_TRANSITION : { delay: CODE_EDITOR_INITIAL_DELAY, ...CODE_EDITOR_LINE_TRANSITION }}>
                      <span className="text-purple-300">const</span> <span className="text-cyan-300">projects</span> <span className="text-slate-500">=</span> <span className="text-slate-500">[</span>
                    </motion.div>
                    <motion.div initial={reducedMotion ? {} : { opacity: 0, x: -10 }} animate={reducedMotion ? {} : { opacity: 1, x: 0 }} transition={reducedMotion ? REDUCED_TRANSITION : { delay: CODE_EDITOR_INITIAL_DELAY + 0.1, ...CODE_EDITOR_LINE_TRANSITION }} className="pl-4">
                      <span className="text-cyan-200">"Student Info System"</span><span className="text-slate-500">,</span>
                    </motion.div>
                    <motion.div initial={reducedMotion ? {} : { opacity: 0, x: -10 }} animate={reducedMotion ? {} : { opacity: 1, x: 0 }} transition={reducedMotion ? REDUCED_TRANSITION : { delay: CODE_EDITOR_INITIAL_DELAY + 0.15, ...CODE_EDITOR_LINE_TRANSITION }} className="pl-4">
                      <span className="text-cyan-200">"BuildHub"</span><span className="text-slate-500">,</span>
                    </motion.div>
                    <motion.div initial={reducedMotion ? {} : { opacity: 0, x: -10 }} animate={reducedMotion ? {} : { opacity: 1, x: 0 }} transition={reducedMotion ? REDUCED_TRANSITION : { delay: CODE_EDITOR_INITIAL_DELAY + 0.2, ...CODE_EDITOR_LINE_TRANSITION }} className="pl-4">
                      <span className="text-cyan-200">"BuKSU Motorpool"</span><span className="text-slate-500">,</span>
                    </motion.div>
                    <motion.div initial={reducedMotion ? {} : { opacity: 0, x: -10 }} animate={reducedMotion ? {} : { opacity: 1, x: 0 }} transition={reducedMotion ? REDUCED_TRANSITION : { delay: CODE_EDITOR_INITIAL_DELAY + 0.25, ...CODE_EDITOR_LINE_TRANSITION }} className="pl-4">
                      <span className="text-cyan-200">"BookMe"</span>
                    </motion.div>
                    <motion.div initial={reducedMotion ? {} : { opacity: 0, x: -10 }} animate={reducedMotion ? {} : { opacity: 1, x: 0 }} transition={reducedMotion ? REDUCED_TRANSITION : { delay: CODE_EDITOR_INITIAL_DELAY + 0.3, ...CODE_EDITOR_LINE_TRANSITION }}>
                      <span className="text-slate-500">];</span> <span className="text-slate-600">// 4 shipped</span>
                    </motion.div>
                  </div>
                </div>
              </motion.div>

              {/* Floating tech badges - enhanced with scroll parallax */}
              <motion.div
                style={reducedMotion ? { willChange: "transform" } : { y: contentProgress ? contentProgress * -50 : 0, willChange: "transform" }}
                animate={reducedMotion ? {} : { y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-2 top-10 glass border border-cyan-400/30 rounded-full px-4 py-2 font-mono2 text-[11px] text-cyan-200"
              >
                AI & ML
              </motion.div>
              <motion.div
                style={reducedMotion ? { willChange: "transform" } : { y: contentProgress ? contentProgress * 60 : 0, willChange: "transform" }}
                animate={reducedMotion ? {} : { y: [0, 12, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -right-2 top-1/3 glass border border-red-400/30 rounded-full px-4 py-2 font-mono2 text-[11px] text-red-300"
              >
                Laravel & Firebase
              </motion.div>
              <motion.div
                style={reducedMotion ? { willChange: "transform" } : { y: contentProgress ? contentProgress * -40 : 0, willChange: "transform" }}
                animate={reducedMotion ? {} : { y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                className="absolute left-6 bottom-8 glass border border-emerald-400/30 rounded-full px-4 py-2 font-mono2 text-[11px] text-emerald-300"
              >
                CCNA Certified
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* Mobile only: compact terminal card (no circuit board, no 3D) */}
        <motion.div
          initial={reducedMotion ? {} : { opacity: 0, y: 20 }}
          animate={entered ? (reducedMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }) : {}}
          transition={reducedMotion ? REDUCED_TRANSITION : MOBILE_TERMINAL_TRANSITION}
          className="lg:hidden mt-2"
        >
          {/* Floating badges row */}
          <div className="flex flex-wrap gap-2 mb-3">
            <FloatingTechBadge delay={0} color="cyan">AI & ML</FloatingTechBadge>
            <FloatingTechBadge delay={0.5} color="red">Laravel & Firebase</FloatingTechBadge>
            <FloatingTechBadge delay={1} color="emerald">CCNA Certified</FloatingTechBadge>
          </div>
          <TerminalCard show={entered} compact reducedMotion={reducedMotion} />
        </motion.div>
      </div>

      <motion.button
        data-testid="scroll-hint-button"
        onClick={() => onNavigate("about")}
        initial={reducedMotion ? {} : { opacity: 0 }}
        animate={entered ? (reducedMotion ? { opacity: 1 } : { opacity: 1 }) : {}}
        transition={reducedMotion ? REDUCED_TRANSITION : SCROLL_HINT_TRANSITION}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-500 hover:text-cyan-300 transition-colors"
      >

        <motion.span animate={reducedMotion ? {} : { y: [0, 6, 0] }} transition={reducedMotion ? REDUCED_TRANSITION : { duration: 1.6, repeat: Infinity }}>
          ▾
        </motion.span>
      </motion.button>
    </section>
  );
}