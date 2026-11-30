import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { MARQUEE_ITEMS } from "../../data/portfolio";

export default function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  const trackRef = useRef(null);
  const animationRef = useRef(null);
  const isPaused = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const animate = () => {
      if (isPaused.current) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      track.scrollLeft += 0.5;
      if (track.scrollLeft >= track.scrollWidth / 2) {
        track.scrollLeft = 0;
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  const handleMouseEnter = () => { isPaused.current = true; };
  const handleMouseLeave = () => { isPaused.current = false; };

  return (
    <motion.div
      ref={trackRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative border-y border-cyan-500/15 bg-white/[0.02] py-4 sm:py-5 overflow-hidden cursor-default"
      aria-hidden="true"
      data-testid="skills-marquee"
      whileHover={{ opacity: 0.85 }}
      transition={{ duration: 0.2 }}
    >
      {/* Fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-r from-[#030509] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-l from-[#030509] to-transparent z-10 pointer-events-none" />

      <div className="flex whitespace-nowrap w-max will-change-transform">
        {items.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center">
            <span className="font-display text-lg sm:text-xl lg:text-2xl font-bold text-slate-600 hover:text-slate-400 transition-colors px-5 sm:px-6 tracking-tight">
              {item}
            </span>
            <span className="text-cyan-400/50 text-xs sm:text-sm">✦</span>
          </span>
        ))}
      </div>
    </motion.div>
  );
}
