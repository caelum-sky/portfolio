import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Terminal } from "lucide-react";
import { useReducedMotion } from "./ScrollTrigger";

const LINKS = [
  { id: "about", label: "About" },
  { id: "languages-tools", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
];

const EASE = [0.22, 1, 0.36, 1];
const SECTION_IDS = ["home", "about", "languages-tools", "experience", "projects", "certifications", "contact"];
const ROOT_MARGIN = "-30% 0px -60% 0px";
const SCROLL_THRESHOLD = 20;
const MOBILE_BREAKPOINT = 1280;

// Helper to update URL hash without scrolling (for active state sync)
const updateHash = (id) => {
  if (typeof window === "undefined") return;
  const newHash = `#${id}`;
  if (window.location.hash !== newHash) {
    history.replaceState(null, "", newHash);
  }
};

// Pre-computed link lookup for O(1) hash validation
const LINK_ID_SET = new Set(LINKS.map(l => l.id));

// Memoized transition configs
const UNDERLINE_TRANSITION = { duration: 0.3, ease: EASE };
const HEADER_TRANSITION = { duration: 0.6, ease: EASE };
const DRAWER_TRANSITION = { duration: 0.25, ease: EASE };
const ICON_TRANSITION = { duration: 0.2 };
const STAGGER_CONFIG = { staggerChildren: 0.04, delayChildren: 0.04 };
const LINK_VARIANTS = {
  hidden: { x: -16, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.25, ease: EASE } },
};

export default function Navbar({ entered, onNavigate, onAsk }) {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const observersRef = useRef([]);
  const prevActiveRef = useRef("home");

  // track scroll position for enhanced glass effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close drawer on desktop resize
  useEffect(() => {
    const query = window.matchMedia(`(min-width: ${MOBILE_BREAKPOINT}px)`);
    const closeOnDesktop = () => {
      if (query.matches) setOpen(false);
    };
    closeOnDesktop();
    query.addEventListener("change", closeOnDesktop);
    return () => query.removeEventListener("change", closeOnDesktop);
  }, []);

  // track active section via IntersectionObserver - optimized with ref tracking
  useEffect(() => {
    // Cleanup previous observers
    observersRef.current.forEach((o) => o?.disconnect());
    observersRef.current = [];

    const observers = SECTION_IDS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && id !== prevActiveRef.current) {
            prevActiveRef.current = id;
            setActiveId(id);
            updateHash(id);
          }
        },
        { rootMargin: ROOT_MARGIN }
      );
      obs.observe(el);
      return obs;
    });
    observersRef.current = observers;
    return () => observersRef.current.forEach((o) => o?.disconnect());
  }, [entered]);

  // Handle navigation with proper URL hash update and history entry
  const go = useCallback((id) => {
    setOpen(false);
    requestAnimationFrame(() => {
      if (typeof window !== "undefined") {
        const newHash = `#${id}`;
        if (window.location.hash !== newHash) {
          history.pushState(null, "", newHash);
        }
      }
      onNavigate(id);
    });
  }, [onNavigate]);

  const handleMenuToggle = useCallback(() => {
    setOpen((v) => !v);
  }, []);

  const handleMobileLinkClick = useCallback((id) => {
    go(id);
  }, [go]);

  const handleMobileAskClick = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      onAsk();
    });
  }, [onAsk]);

  // Handle browser back/forward navigation - sync active state
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.slice(1);
      if (hash && LINK_ID_SET.has(hash)) {
        setActiveId(hash);
        prevActiveRef.current = hash;
      } else if (!hash) {
        setActiveId("home");
        prevActiveRef.current = "home";
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Memoize header className to avoid recalculation
  const headerClassName = useMemo(() =>
    `fixed top-0 left-0 right-0 z-50 border-b border-cyan-500/20 transition-all duration-300 ${
      scrolled ? "glass shadow-[0_4px_30px_rgba(0,0,0,0.4)]" : "bg-transparent backdrop-blur-[12px]"
    }`, [scrolled]);

  // Memoize active link styles to prevent recalculation
  const getLinkStyle = useCallback((id) => ({
    color: activeId === id ? "#00f0ff" : "#94a3b8",
  }), [activeId]);

  return (
    <motion.header
      initial={reducedMotion ? {} : { y: -70, opacity: 0 }}
      animate={entered ? { y: 0, opacity: 1 } : {}}
      transition={reducedMotion ? { duration: 0.01 } : HEADER_TRANSITION}
      className={headerClassName}
      data-testid="navbar"
      style={{ willChange: "transform, opacity, box-shadow" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          data-testid="nav-logo"
          onClick={() => go("home")}
          className="font-mono2 text-sm font-bold text-white tracking-tight hover:text-cyan-300 transition-colors relative group touch-target"
        >
          JSD<span className="text-cyan-400">://</span>
          <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-cyan-400 transition-all duration-300 group-hover:w-full" />
        </button>

        {/* Desktop nav */}
        <nav className="hidden xl:flex items-center gap-5 2xl:gap-7">
          {LINKS.map((l) => (
            <button
              key={l.id}
              data-testid={`nav-link-${l.id}`}
              onClick={() => go(l.id)}
              className="relative font-mono2 text-xs tracking-widest uppercase transition-colors group touch-target"
              style={{ willChange: "color" }}
            >
              <span className={`transition-colors ${activeId === l.id ? "text-cyan-300" : "text-slate-400 group-hover:text-cyan-300"}`}>
                {l.label}
              </span>
              {/* animated underline - respects reduced motion */}
              <motion.span
                className="absolute -bottom-0.5 left-0 h-px bg-gradient-to-r from-cyan-400 to-blue-500"
                initial={false}
                animate={reducedMotion ? { width: activeId === l.id ? "100%" : "0%" } : { width: [activeId === l.id ? "100%" : "0%"] }}
                transition={reducedMotion ? { duration: 0.01 } : UNDERLINE_TRANSITION}
                style={{ willChange: "width" }}
              />
            </button>
          ))}
          <button
            data-testid="nav-ask-button"
            onClick={onAsk}
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-4 py-1.5 font-mono2 text-xs tracking-widest uppercase text-cyan-200 hover:bg-cyan-400/20 transition-all hover:border-cyan-400/70 hover:shadow-[0_0_15px_rgba(0,240,255,0.2)] touch-target"
          >
            <Terminal className="w-3.5 h-3.5" />
            Ask AI
          </button>
        </nav>

        {/* Mobile hamburger */}
        <button
          data-testid="nav-menu-toggle"
          className="xl:hidden w-10 h-10 flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 hover:text-cyan-300 hover:border-cyan-400/40 transition-all active:scale-95 touch-target"
          onClick={handleMenuToggle}
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="primary-navigation"
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={reducedMotion ? {} : { rotate: -90, opacity: 0 }}
                animate={reducedMotion ? {} : { rotate: 0, opacity: 1 }}
                exit={reducedMotion ? {} : { rotate: 90, opacity: 0 }}
                transition={reducedMotion ? { duration: 0.01 } : ICON_TRANSITION}
              >
                <X className="w-5 h-5" />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={reducedMotion ? {} : { rotate: 90, opacity: 0 }}
                animate={reducedMotion ? {} : { rotate: 0, opacity: 1 }}
                exit={reducedMotion ? {} : { rotate: -90, opacity: 0 }}
                transition={reducedMotion ? { duration: 0.01 } : ICON_TRANSITION}
              >
                <Menu className="w-5 h-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Mobile dropdown menu - Using transform-based animation instead of height for better touch handling */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reducedMotion ? {} : { opacity: 0, y: -10 }}
            animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
            exit={reducedMotion ? {} : { opacity: 0, y: -10 }}
            transition={reducedMotion ? { duration: 0.01 } : DRAWER_TRANSITION}
            id="primary-navigation"
            className="xl:hidden glass border-t border-cyan-500/10 max-h-[calc(100vh-4rem)] overflow-y-auto"
            style={{ willChange: 'transform, opacity' }}
          >
            <motion.div
              className="px-4 py-3 flex flex-col gap-1"
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                visible: { transition: reducedMotion ? {} : STAGGER_CONFIG },
                hidden: {},
              }}
            >
              {LINKS.map((l) => (
                <motion.button
                  key={l.id}
                  data-testid={`nav-mobile-link-${l.id}`}
                  variants={LINK_VARIANTS}
                  onClick={() => handleMobileLinkClick(l.id)}
                  className={`text-left w-full flex items-center justify-between rounded-lg px-3 py-3 font-mono2 text-sm tracking-widest uppercase transition-all touch-target ${
                    activeId === l.id
                      ? "text-cyan-300 bg-cyan-400/10 border border-cyan-400/20"
                      : "text-slate-300 hover:text-cyan-300 hover:bg-white/[0.04]"
                  }`}
                >
                  {l.label}
                  {activeId === l.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                  )}
                </motion.button>
              ))}
              <motion.button
                data-testid="nav-mobile-ask-button"
                variants={LINK_VARIANTS}
                onClick={handleMobileAskClick}
                className="flex items-center gap-2 mt-1 rounded-lg px-3 py-3 font-mono2 text-sm tracking-widest uppercase text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 hover:bg-cyan-400/15 transition-all touch-target"
              >
                <Terminal className="w-4 h-4" />
                Ask AI
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
