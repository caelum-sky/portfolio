import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Wand2, Layers, Smartphone, Brain, ShieldCheck, GitBranch } from "lucide-react";
import { Reveal, SectionHead } from "./Section";
import { useScrollTrigger, useReducedMotion } from "./ScrollTrigger";
import { DISCIPLINES } from "../../data/portfolio";

const ICONS = {
  wand: Wand2,
  layers: Layers,
  mobile: Smartphone,
  brain: Brain,
  shield: ShieldCheck,
  diagram: GitBranch,
};

// Color themes per discipline for variety
const DISCIPLINE_THEMES = [
  { accent: "cyan", glow: "rgba(0, 240, 255, 0.3)", iconBg: "bg-cyan-400/10", border: "border-cyan-400/30" },
  { accent: "purple", glow: "rgba(168, 85, 247, 0.3)", iconBg: "bg-purple-400/10", border: "border-purple-400/30" },
  { accent: "emerald", glow: "rgba(16, 185, 129, 0.3)", iconBg: "bg-emerald-400/10", border: "border-emerald-400/30" },
  { accent: "orange", glow: "rgba(249, 115, 22, 0.3)", iconBg: "bg-orange-400/10", border: "border-orange-400/30" },
  { accent: "red", glow: "rgba(239, 68, 68, 0.3)", iconBg: "bg-red-400/10", border: "border-red-400/30" },
  { accent: "blue", glow: "rgba(59, 130, 246, 0.3)", iconBg: "bg-blue-400/10", border: "border-blue-400/30" },
];

export default function Skills() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const { ref: gridRef, isVisible, progress } = useScrollTrigger({
    threshold: Array.from({ length: 21 }, (_, i) => i / 20),
    triggerOnce: false,
  });

  // Subtle parallax for the ambient glow
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
  }, [progress, reducedMotion]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative py-20 sm:py-28 overflow-hidden"
      data-testid="skills-section"
    >
      {/* Ambient glow - now with subtle parallax */}
      <motion.div
        style={{ y: progress ? progress * 30 : 0 }}
        animate={reducedMotion ? {} : { y: [0, 15, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-cyan-500/4 blur-[120px] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <Reveal>
          <SectionHead
            index="02"
            eyebrow="What I Build"
            title="Core Disciplines"
            sub="From spinning up a Laravel API to packaging an Android build to configuring a Cisco topology — here's what I actually do."
          />
        </Reveal>

        {/* Grid: 1 col on mobile, 2 on sm, 3 on lg */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
          style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? "translateY(0)" : "translateY(30px)" }}
        >
          {DISCIPLINES.map((d, i) => {
            const Icon = ICONS[d.icon];
            const theme = DISCIPLINE_THEMES[i % DISCIPLINE_THEMES.length];
            const cardRef = useRef(null);

            return (
              <Reveal key={d.title} delay={i * 0.06}>
                <motion.div
                  ref={cardRef}
                  data-testid={`discipline-card-${i}`}
                  whileHover={{
                    y: -8,
                    borderColor: theme.glow,
                    boxShadow: `0 0 40px ${theme.glow}`,
                    scale: 1.02,
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                  className="group relative h-full glass rounded-2xl p-5 sm:p-6 transition-all duration-300 overflow-hidden touch-target"
                  style={{
                    borderColor: theme.border,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.05)`,
                  }}
                >
                  {/* Animated border gradient on hover */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    animate={{
                      opacity: [0, 0.3, 0],
                      borderColor: [theme.glow, theme.glow, theme.glow],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    style={{ borderWidth: "1px", borderStyle: "solid" }}
                  />

                  {/* Floating particles inside card on hover */}
                  <motion.div
                    className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {[...Array(3)].map((_, idx) => (
                      <motion.div
                        key={idx}
                        className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
                        style={{
                          background: theme.glow.replace("0.3", "0.6"),
                          left: `${15 + idx * 30}%`,
                          top: `${20 + idx * 25}%`,
                        }}
                        animate={reducedMotion ? {} : { scale: [0.5, 1, 0.5], opacity: [0.3, 0.8, 0.3] }}
                        transition={{ duration: 2 + idx * 0.5, repeat: Infinity, delay: idx * 0.3, ease: "easeInOut" }}
                      />
                    ))}
                  </motion.div>

                  {/* Icon with dynamic glow */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center mb-4 sm:mb-5 relative group-hover:shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all"
                    style={{
                      background: theme.iconBg,
                      border: `1px solid ${theme.border.replace("border-", "")}`,
                    }}
                  >
                    <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" style={{ color: theme.accent === "cyan" ? "#00f0ff" : theme.accent === "purple" ? "#a855f7" : theme.accent === "emerald" ? "#10b981" : theme.accent === "orange" ? "#f97316" : theme.accent === "red" ? "#ef4444" : "#3b82f6" }} />
                    {/* Ring animation */}
                    <motion.div
                      className="absolute inset-0 rounded-xl pointer-events-none"
                      animate={reducedMotion ? {} : { scale: [1, 1.4], opacity: [0.4, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                      style={{ border: `1px solid ${theme.glow.replace("0.3", "0.6")}` }}
                    />
                  </motion.div>

                  <motion.h3
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.03, duration: 0.4 }}
                    className="font-display text-base sm:text-lg font-bold text-white mb-1.5 sm:mb-2 relative z-10"
                  >
                    {d.title}
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.03, duration: 0.4 }}
                    className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4 relative z-10"
                  >
                    {d.desc}
                  </motion.p>

                  {/* Tech tags with stagger animation */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.03, duration: 0.4, staggerChildren: 0.03 }}
                    className="flex flex-wrap gap-1 sm:gap-1.5 relative z-10"
                  >
                    {d.techs.map((t, ti) => (
                      <motion.span
                        key={t}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.05, backgroundColor: theme.glow.replace("0.3", "0.2") }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className="rounded border px-1.5 sm:px-2 py-0.5 font-mono2 text-[9px] sm:text-[10px] transition-colors cursor-default"
                        style={{
                          borderColor: theme.border,
                          color: "#94a3b8",
                          backgroundColor: "rgba(255,255,255,0.03)",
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
