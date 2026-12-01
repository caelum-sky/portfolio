import { useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { Wand2, Layers, Smartphone, Brain, ShieldCheck, GitBranch, BarChart2, Code2, Database, Zap, Globe, Terminal } from "lucide-react";
import { Reveal, SectionHead, EASE } from "./Section";
import { useScrollTrigger, useReducedMotion } from "./ScrollTrigger";
import { DISCIPLINES } from "../../data/portfolio";

const DISCIPLINE_ICONS = {
  wand: Wand2,
  layers: Layers,
  mobile: Smartphone,
  brain: Brain,
  shield: ShieldCheck,
  diagram: GitBranch,
};

const DISCIPLINE_THEMES = [
  { accent: "cyan", glow: "rgba(0, 240, 255, 0.3)", iconBg: "bg-cyan-400/10", border: "border-cyan-400/30", color: "#00f0ff" },
  { accent: "purple", glow: "rgba(168, 85, 247, 0.3)", iconBg: "bg-purple-400/10", border: "border-purple-400/30", color: "#a855f7" },
  { accent: "emerald", glow: "rgba(16, 185, 129, 0.3)", iconBg: "bg-emerald-400/10", border: "border-emerald-400/30", color: "#10b981" },
  { accent: "orange", glow: "rgba(249, 115, 22, 0.3)", iconBg: "bg-orange-400/10", border: "border-orange-400/30", color: "#f97316" },
  { accent: "red", glow: "rgba(239, 68, 68, 0.3)", iconBg: "bg-red-400/10", border: "border-red-400/30", color: "#ef4444" },
  { accent: "blue", glow: "rgba(59, 130, 246, 0.3)", iconBg: "bg-blue-400/10", border: "border-blue-400/30", color: "#3b82f6" },
];

// Pre-compute expensive values outside render
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);
const CARD_HOVER_TRANSITION = { type: "spring", stiffness: 300, damping: 22 };
const ICON_HOVER_TRANSITION = { type: "spring", stiffness: 400, damping: 17 };
const TAG_HOVER_TRANSITION = { type: "spring", stiffness: 300, damping: 20 };

export default function LanguagesAndTools() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const { ref: gridRef, isVisible, progress } = useScrollTrigger({
    threshold: THRESHOLDS,
    triggerOnce: true,
  });

  // Memoize background animation props to prevent re-renders
  const bgAnimationProps = useMemo(() => ({
    animate: { y: progress ? progress * 10 : 0 },
    transition: { duration: 12, ease: "easeInOut" },
    style: { willChange: "transform" }
  }), [progress]);

  const cyanBgAnimationProps = useMemo(() => ({
    animate: { y: progress ? progress * 5 : 0 },
    transition: { duration: 14, ease: "easeInOut" },
    style: { willChange: "transform" }
  }), [progress]);

  return (
    <section
      id="languages-tools"
      ref={sectionRef}
      className="relative py-24 sm:py-32 overflow-hidden"
      data-testid="languages-tools-section"
    >
      {/* Subtle animated background */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-950"
        {...bgAnimationProps}
      >
        <motion.div
          className="absolute inset-0 bg-cyan-900/5"
          {...cyanBgAnimationProps}
        />
      </motion.div>

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <SectionHead
          index="02"
          eyebrow="TECHNOLOGICAL ARSENAL / 02"
          title="Languages & Tools"
          sub="The concrete technologies I reach for across every layer — grouped by domain."
        />

        {/* DISCIPLINES Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16"
          style={{ opacity: 1, transform: "translateY(0)" }}
        >
          {DISCIPLINES.map((d, i) => {
            const Icon = DISCIPLINE_ICONS[d.icon];
            const theme = DISCIPLINE_THEMES[i % DISCIPLINE_THEMES.length];
            const iconColor = theme.color;

            return (
              <Reveal key={d.title} delay={i * 0.08}>
                <motion.div
                  whileHover={{
                    y: -4,
                    borderColor: theme.glow,
                    boxShadow: `0 0 40px ${theme.glow}`,
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={CARD_HOVER_TRANSITION}
                  className="group relative h-full glass rounded-2xl border p-6 sm:p-8 transition-all duration-300 overflow-hidden"
                  style={{
                    borderColor: theme.border,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.05)`,
                    willChange: "transform, box-shadow, border-color",
                  }}
                >
                  {/* Animated border gradient on hover - respects reduced motion */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    animate={reducedMotion ? {} : { opacity: [0, 0.3, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    style={{ borderWidth: "1px", borderStyle: "solid", willChange: "opacity" }}
                  />

                  {/* Icon with dynamic glow */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    transition={ICON_HOVER_TRANSITION}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center mb-4 sm:mb-5 relative group-hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all"
                    style={{
                      background: theme.iconBg,
                      border: `1px solid ${theme.border.replace("border-", "")}`,
                      willChange: "transform",
                    }}
                  >
                    <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" style={{ color: iconColor }} />

                    {/* Ring animation - respects reduced motion */}
                    <motion.div
                      className="absolute inset-0 rounded-xl pointer-events-none"
                      animate={reducedMotion ? {} : { scale: [1, 1.4], opacity: [0.4, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                      style={{ border: `1px solid ${theme.glow.replace("0.3", "0.6")}`, willChange: "transform, opacity" }}
                    />
                  </motion.div>

                  <motion.h3
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.03, duration: 0.4, ease: EASE }}
                    className="font-display text-base sm:text-lg font-bold text-white mb-1.5 sm:mb-2 relative z-10"
                  >
                    {d.title}
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.03, duration: 0.4, ease: EASE }}
                    className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4 relative z-10"
                  >
                    {d.desc}
                  </motion.p>

                  {/* Tech tags with stagger animation */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.03, duration: 0.4, staggerChildren: 0.03, ease: EASE }}
                    className="flex flex-wrap gap-1 sm:gap-1.5 relative z-10"
                  >
                    {d.techs.map((t) => (
                      <motion.span
                        key={t}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.05, backgroundColor: theme.glow.replace("0.3", "0.2") }}
                        transition={TAG_HOVER_TRANSITION}
                        className="rounded border px-1.5 sm:px-2 py-0.5 font-mono2 text-[9px] sm:text-[10px] transition-colors cursor-default"
                        style={{
                          borderColor: theme.border,
                          color: "#94a3b8",
                          backgroundColor: "rgba(255,255,255,0.03)",
                          willChange: "transform, background-color",
                        }}
                      >
                        {t}
                      </motion.span>
                    ))}
                  </motion.div>
                </motion.div>
              </Reveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}