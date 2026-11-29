import { useEffect, useRef, useState, useCallback } from "react";
import { useReducedMotion } from "./Section";

/**
 * useReducedMotion - re-exported from Section for convenience
 */
export { useReducedMotion } from "./Section";

/**
 * ScrollTrigger - lightweight scroll-based animation trigger.
 * Uses IntersectionObserver for performance.
 * Returns ref to attach to element and progress (0-1) of reveal.
 */
export function useScrollTrigger({
  threshold = 0.1,
  rootMargin = "0px",
  triggerOnce = true,
  onEnter,
  onExit,
} = {}) {
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const elementRef = useRef(null);
  const observerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const setRef = useCallback((node) => {
    elementRef.current = node;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    if (reducedMotion) {
      setIsVisible(true);
      setProgress(1);
      onEnter?.();
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            onEnter?.();

            if (triggerOnce) {
              observerRef.current?.unobserve(entry.target);
            }
          } else if (!triggerOnce) {
            setIsVisible(false);
            onExit?.();
          }
        });
      },
      { threshold: Array.isArray(threshold) ? threshold : [threshold], rootMargin }
    );

    if (node) {
      observerRef.current.observe(node);
    }
  }, [threshold, rootMargin, triggerOnce, onEnter, onExit, reducedMotion]);

  // For progress-based animations, track scroll position within element
  useEffect(() => {
    if (reducedMotion || !elementRef.current || !Array.isArray(threshold)) return;

    const handleScroll = () => {
      const el = elementRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Progress from when top enters to when bottom leaves
      const start = -rect.height;
      const end = windowHeight;
      const current = rect.top;
      const p = 1 - (current - start) / (end - start);
      setProgress(Math.max(0, Math.min(1, p)));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial calculation

    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold, reducedMotion]);

  return { ref: setRef, isVisible, progress };
}

/**
 * ScrollProgress - tracks overall page scroll progress (0-1)
 */
export function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? scrollTop / docHeight : 0);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [reducedMotion]);

  return progress;
}

/**
 * Parallax - creates parallax motion values for framer-motion
 */
export function useParallax(speed = 0.5) {
  const { ref, progress } = useScrollTrigger({
    threshold: Array.from({ length: 101 }, (_, i) => i / 100),
    triggerOnce: false,
  });

  // Convert progress (0-1) to parallax offset
  const y = progress * speed * 100; // pixels

  return { ref, y };
}

/**
 * StaggeredChildren - helper for staggered reveal animations
 */
export function useStaggeredReveal(count, { delay = 0.1, startDelay = 0 } = {}) {
  const { ref, isVisible } = useScrollTrigger({ threshold: 0.1 });

  const delays = useMemo(
    () => Array.from({ length: count }, (_, i) => startDelay + i * delay),
    [count, delay, startDelay]
  );

  return { ref, isVisible, delays };
}

import { useMemo } from "react";