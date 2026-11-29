import { useRef } from "react";
import { Github, Linkedin, Mail, ArrowUp, Sparkles, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { SOCIALS } from "../../data/portfolio";
import FooterGlobe from "./FooterGlobe";
import { useScrollTrigger, useReducedMotion } from "./ScrollTrigger";

const ICONS = { github: Github, linkedin: Linkedin, mail: Mail };

export default function Footer({ onNavigate }) {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const { ref: footerRef, isVisible, progress } = useScrollTrigger({
    threshold: 0.1,
    triggerOnce: false,
  });

  return (
    <footer
      id="footer"
      ref={footerRef}
      className="relative border-t border-cyan-500/15 py-10 sm:py-12 overflow-hidden"
      data-testid="footer"
      style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? "translateY(0)" : "translateY(30px)" }}
    >
      {/* Ambient glow with parallax */}
      <motion.div
        style={{ x: progress ? progress * 20 : 0, y: progress ? progress * -15 : 0 }}
        animate={reducedMotion ? {} : { x: [0, 10, 0], y: [0, -8, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-0 top-0 w-96 h-96 rounded-full bg-cyan-500/4 blur-[120px] pointer-events-none -translate-y-1/2"
      />
      <motion.div
        style={{ x: progress ? progress * -15 : 0, y: progress ? progress * 10 : 0 }}
        animate={reducedMotion ? {} : { x: [0, -8, 0], y: [0, 6, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
        className="absolute right-0 bottom-0 w-72 h-72 rounded-full bg-purple-500/3 blur-[100px] pointer-events-none"
      />

      {/* Floating particles in background */}
      <motion.div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        animate={reducedMotion ? {} : { opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {[...Array(8)].map((_, idx) => (
          <motion.div
            key={idx}
            className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
            style={{
              left: `${5 + idx * 11}%`,
              top: `${10 + idx * 10}%`,
              background: idx % 2 === 0 ? "rgba(0,240,255,0.5)" : "rgba(168,85,247,0.5)",
            }}
            animate={reducedMotion ? {} : { scale: [0.3, 1, 0.3], opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: 2.5 + idx * 0.4, repeat: Infinity, delay: idx * 0.3, ease: "easeInOut" }}
          />
        ))}
      </motion.div>

      <div className="max-w-6xl mx-auto px-4 sm:px-5 relative z-10">
        {/* Globe visitor map */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center gap-2"
        >
          <p className="font-mono2 text-[9px] sm:text-[10px] tracking-[0.25em] sm:tracking-[0.3em] uppercase text-cyan-500/60">
            Visitors Around the Globe
          </p>
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="relative rounded-2xl border border-cyan-500/15 bg-white/[0.02] p-2 overflow-hidden touch-target"
          >
            <FooterGlobe />
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              animate={reducedMotion ? {} : { opacity: [0, 0.3, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              style={{ border: "1px solid rgba(0,240,255,0.4)", borderWidth: "1px" }}
            />
          </motion.div>
        </motion.div>

        {/* Divider with gradient */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
          className="w-full h-px relative my-4"
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: "linear-gradient(90deg, transparent, rgba(0,240,255,0.6), transparent)" }}
          />
        </motion.div>

        {/* Bottom row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.5, ease: "easeOut" }}
          className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 text-center sm:text-left"
        >
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <div className="font-mono2 text-sm font-bold text-white flex items-center gap-1">
              JSD<span className="text-cyan-400">://</span>
            </div>
            <motion.p
              className="font-mono2 text-[10px] sm:text-[11px] text-slate-500 mt-0.5 sm:mt-1"
              animate={reducedMotion ? {} : { opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              Designed & built by John Symaiah M. Dagooc · Code. Ship. Rep.
            </motion.p>
          </motion.div>

          {/* Socials + Back to top */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="flex items-center gap-2 sm:gap-3"
          >
            {SOCIALS.filter((s) => ICONS[s.icon]).map((s, idx) => {
              const Icon = ICONS[s.icon];
              return (
                <motion.a
                  key={s.label}
                  data-testid={`footer-social-${s.label.toLowerCase()}`}
                  href={s.href}
                  target={s.href.startsWith("mailto") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  whileHover={{ y: -3, scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17, delay: idx * 0.05 }}
                  className="w-9 h-9 rounded-full border border-cyan-500/25 bg-white/[0.03] flex items-center justify-center text-slate-400 hover:text-cyan-300 hover:border-cyan-400/50 hover:shadow-[0_0_12px_rgba(0,240,255,0.2)] transition-all active:scale-90 touch-target relative overflow-hidden"
                >
                  <Icon className="w-4 h-4 relative z-10" />
                  {/* Animated ring on hover */}
                  <motion.div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    initial={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    style={{ border: "1px solid rgba(0,240,255,0.5)" }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    animate={reducedMotion ? {} : { scale: [1, 1.4], opacity: [0.3, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: idx * 0.3, ease: "easeOut" }}
                    style={{ border: "1px solid rgba(0,240,255,0.3)" }}
                  />
                </motion.a>
              );
            })}
            <motion.button
              data-testid="back-to-top-button"
              onClick={() => onNavigate("home")}
              aria-label="Back to top"
              whileHover={{ y: -3, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              className="w-9 h-9 rounded-full border border-cyan-400/40 bg-cyan-400/10 flex items-center justify-center text-cyan-300 hover:bg-cyan-400/20 hover:shadow-[0_0_15px_rgba(0,240,255,0.3)] transition-all active:scale-90 touch-target relative overflow-hidden"
            >
              <motion.div
                whileHover={{ rotate: -360 }}
                transition={{ type: "spring", stiffness: 500, damping: 20, duration: 0.5 }}
              >
                <ArrowUp className="w-4 h-4" />
              </motion.div>
              {/* Pulse ring */}
              <motion.div
                className="absolute inset-0 rounded-full pointer-events-none"
                animate={reducedMotion ? {} : { scale: [1, 1.5], opacity: [0.4, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut" }}
                style={{ border: "2px solid rgba(0,240,255,0.5)" }}
              />
              {/* Sparkle on hover */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  className="absolute top-2 right-2"
                  animate={reducedMotion ? {} : { rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                </motion.div>
              </motion.div>
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
}