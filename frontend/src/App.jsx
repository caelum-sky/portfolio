import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Lenis from "lenis";
import { Toaster } from "@/components/ui/sonner";
import "@/App.css";
import GalaxyCursor from "@/components/portfolio/GalaxyCursor";
import Starfield from "@/components/portfolio/Starfield";
import WelcomeGate from "@/components/portfolio/WelcomeGate";
import Navbar from "@/components/portfolio/Navbar";
import Hero from "@/components/portfolio/Hero";
import Marquee from "@/components/portfolio/Marquee";
import About from "@/components/portfolio/About";
import LanguagesAndTools from "@/components/portfolio/Skills";
import Experience from "@/components/portfolio/Experience";
import Projects from "@/components/portfolio/Projects";
import { Achievements, Certifications } from "@/components/portfolio/Credentials";
import Resume from "@/components/portfolio/Resume";
import Contact from "@/components/portfolio/Contact";
import Footer from "@/components/portfolio/Footer";
import AskMeModal from "@/components/portfolio/AskMeModal";
import OwnerUpload from "@/components/portfolio/OwnerUpload";

/**
 * Whether the device uses a coarse pointer (touch screen).
 * Evaluated once at module level — no need to re-check at runtime.
 */
const IS_TOUCH = typeof window !== "undefined"
  ? window.matchMedia("(pointer: coarse)").matches
  : false;

function App() {
  const [entered, setEntered] = useState(false);
  const [amaOpen, setAmaOpen] = useState(false);
  const [ownerUploadOpen, setOwnerUploadOpen] = useState(false);
  const lenisRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  /**
   * Visitor ping — fire-and-forget, sent once on page load.
   *
   * • When VITE_BACKEND_URL is set (e.g. https://…onrender.com) the full URL is used.
   * • When VITE_BACKEND_URL is an empty string (Firebase Hosting with a rewrite rule)
   *   the URL correctly becomes "/api/visits/ping" — handled by the hosting rewrite.
   * • The ping is intentionally fired immediately (not gated behind `entered`)
   *   so we capture visits even when users skip the intro quickly.
   * • 5-second timeout prevents hanging on slow connections.
   */
  useEffect(() => {
    const api = (import.meta.env.VITE_BACKEND_URL || "") + "/api";
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    fetch(`${api}/visits/ping`, { method: "POST", signal: controller.signal })
      .catch(() => {})
      .finally(() => clearTimeout(timeoutId));
  }, []);

  /**
   * Lenis smooth-scroll — skip entirely on touch devices.
   * On coarse-pointer (mobile/tablet) native momentum scroll feels better and
   * Lenis can interfere with iOS rubber-band bounce.
   */
  useEffect(() => {
    if (IS_TOUCH) return;

    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenisRef.current = lenis;
    let raf;
    const loop = (t) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock scroll while WelcomeGate is visible
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!entered) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, [entered]);

  // Secret keyboard shortcut: Ctrl/Cmd + Shift + U to open Owner Upload
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "U") {
        e.preventDefault();
        setOwnerUploadOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleEnter = useCallback(() => setEntered(true), []);

  const scrollTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    // On mobile/touch devices, use native scroll for better performance on low-spec devices.
    // Many older Android WebViews / iOS < 15.4 ignore the options form of scrollTo,
    // in which case the target position is parsed as NaN and nothing scrolls at all.
    // So: try the options form, then verify it actually moved, and hard-fall-back to
    // an instant jump if it didn't.
    if (IS_TOUCH) {
      const navbarHeight = 70;
      const startY = window.scrollY;
      const targetY = Math.max(0, el.getBoundingClientRect().top + startY - navbarHeight);

      try {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      } catch {
        /* fall through to the check below */
      }

      // If the browser ignored the options object, snap (or use the legacy signature).
      window.setTimeout(() => {
        if (Math.abs(window.scrollY - startY) < 2 && Math.abs(window.scrollY - targetY) > 2) {
          try {
            window.scrollTo({ top: targetY, behavior: "auto" });
          } catch {
            window.scrollTo(0, targetY); // legacy signature
          }
        }
      }, 50);
    } else if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -70, duration: 1.4 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-[#05080D] text-slate-100 overflow-x-hidden">
      {/* Skip to main content */}
      <a
        href="#main-content"
        className="pointer-none absolute top-0 left-0 p-2 bg-white/[0.04] text-xs sm:text-sm text-slate-500 focus:pointer-auto focus:bg-white/[0.08] focus:text-cyan-300 focus:outline-none focus:outline-2 focus:outline-offset-2 focus:outline-cyan-400"
        data-testid="skip-link"
      >
        Skip to main content
      </a>

      <GalaxyCursor />
      <Starfield />
      <div className="grain" />

      {/* Scroll progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] origin-left bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"
        style={{ scaleX: progress }}
        data-testid="scroll-progress-bar"
      />

      <AnimatePresence>
        {!entered && <WelcomeGate key="gate" onEnter={handleEnter} />}
      </AnimatePresence>

      <Navbar entered={entered} onNavigate={scrollTo} onAsk={() => setAmaOpen(true)} />

      <main id="main-content" className="relative z-10">
        <Hero entered={entered} onNavigate={scrollTo} onAsk={() => setAmaOpen(true)} />
        <Marquee />
        <About />
        <LanguagesAndTools />
        <Experience />
        <Projects />
        <Achievements />
        <Certifications />
        <Resume />
        <Contact />
      </main>

      <Footer onNavigate={scrollTo} />
      <AskMeModal open={amaOpen} onClose={() => setAmaOpen(false)} />
      <OwnerUpload open={ownerUploadOpen} onClose={() => setOwnerUploadOpen(false)} />
      <Toaster position="bottom-right" theme="dark" />
    </div>
  );
}

export default App;
