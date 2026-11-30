import { useRef } from "react";
import { GraduationCap, Building2, GitBranch, Check, Sparkles, Circle, CircleDot } from "lucide-react";
import { motion } from "framer-motion";
import { SectionHead } from "./Section";
import { useReducedMotion } from "./ScrollTrigger";
import { TIMELINE } from "../../data/portfolio";

const ICONS = { grad: GraduationCap, building: Building2, branch: GitBranch };

// Per-item color themes
const ITEM_THEMES = [
  { accent: "gold", glow: "rgba(250, 204, 21, 0.4)", gradient: "linear-gradient(to right, rgba(250,204,21,0.28), rgba(245,158,11,0.08), rgba(249,115,22,0.22))" },
  { accent: "cyan", glow: "rgba(0, 240, 255, 0.4)", gradient: "linear-gradient(to right, rgba(0,240,255,0.24), rgba(59,130,246,0.08), rgba(168,85,247,0.22))" },
  { accent: "emerald", glow: "rgba(16, 185, 129, 0.4)", gradient: "linear-gradient(to right, rgba(16,185,129,0.24), rgba(20,184,166,0.08), rgba(0,240,255,0.2))" },
];

export default function Experience() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-20 sm:py-28 overflow-hidden"
      data-testid="experience-section"
    >
      {/* Ambient glows */}
      <motion.div
        className="absolute left-0 top-1/2 w-80 h-80 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -translate-y-1/2"
      />
      <motion.div
        className="absolute right-0 bottom-1/4 w-64 h-64 rounded-full bg-emerald-500/4 blur-[100px] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <SectionHead
          index="03"
          eyebrow="Track Record"
          title="Experience & Education"
          sub="A BSIT degree in hand, real training on the resume, and the systems I've shipped along the way."
        />

        {/* Timeline container */}
        <div className="relative w-full min-w-0" style={{ opacity: 1, transform: "translateY(0)" }}>
          {/* Vertical line with animated gradient + progress rings */}
          <div className="absolute left-[5px] sm:left-[9px] top-2 bottom-2 w-px flex flex-col items-center justify-between pointer-events-none">
            {/* Progress indicator rings on the timeline */}
            <motion.div
              className="w-2.5 h-2.5 rounded-full border-2 border-cyan-400/50 bg-transparent"
              animate={reducedMotion ? {} : { opacity: [0.6, 1, 0.6], scale: [1, 1.2, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="w-2.5 h-2.5 rounded-full border-2 border-purple-400/50 bg-transparent"
              animate={reducedMotion ? {} : { opacity: [0.6, 1, 0.6], scale: [1, 1.2, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />
            <motion.div
              className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400/50 bg-transparent"
              animate={reducedMotion ? {} : { opacity: [0.6, 1, 0.6], scale: [1, 1.2, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            />
            {/* Animated gradient line */}
            <motion.div
              className="flex-1 w-px mx-auto"
              animate={reducedMotion ? {} : { opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              style={{ background: "linear-gradient(to bottom, rgba(0,240,255,0.6), rgba(168,85,247,0.4), rgba(16,185,129,0.6))" }}
            />
          </div>

          <div className="space-y-8 sm:space-y-10">
            {TIMELINE.map((item, i) => {
              const Icon = ICONS[item.icon];
              const theme = ITEM_THEMES[i % ITEM_THEMES.length];
              const isGrad = item.graduate;
              const themeOverride = isGrad
                ? { accent: "gold", glow: "rgba(250, 204, 21, 0.4)", gradient: "linear-gradient(to right, rgba(250,204,21,0.28), rgba(245,158,11,0.08), rgba(249,115,22,0.22))" }
                : theme;
              const isLast = i === TIMELINE.length - 1;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                >
                  <div className="relative pl-5 sm:pl-8" data-testid={`timeline-item-${i}`}>
                    {/* Timeline dot with animated glow */}
                    <motion.div
                      className={`absolute left-0 top-4 sm:top-5 -translate-x-1/2 w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center ${
                        isGrad
                          ? "border-yellow-400 bg-yellow-400/20"
                          : "border-cyan-400 bg-cyan-400/20"
                      }`}
                      animate={reducedMotion ? {} : { boxShadow: ["0 0 14px " + themeOverride.glow, "0 0 28px " + themeOverride.glow, "0 0 14px " + themeOverride.glow] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                      style={{ willChange: "box-shadow" }}
                    >
                      <span
                        className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${
                          isGrad ? "bg-yellow-300" : "bg-cyan-300"
                        } relative z-10`}
                      />
                      {/* Pulse ring */}
                      <motion.div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        animate={reducedMotion ? {} : { scale: [1, 1.6], opacity: [0.5, 0] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3, ease: "easeOut" }}
                        style={{ border: `2px solid ${isGrad ? "rgba(250,204,21,0.6)" : "rgba(0,240,255,0.6)"}` }}
                      />
                    </motion.div>

                    {/* Progress indicator on timeline line */}
                    {!isLast && (
                      <motion.div
                        className="absolute left-[5px] sm:left-[9px] top-0 bottom-0 w-px -translate-x-1/2 pointer-events-none"
                        style={{
                          background: `linear-gradient(to bottom, ${themeOverride.glow}, ${themeOverride.glow.replace("0.4", "0.1")})`,
                        }}
                      >
                        <motion.div
                          className="absolute w-2 h-2 rounded-full -translate-x-1/2 left-1/2"
                          style={{
                            background: themeOverride.accent === "gold" ? "#facc15" : themeOverride.accent === "cyan" ? "#00f0ff" : "#10b981",
                            boxShadow: `0 0 8px ${themeOverride.accent === "gold" ? "#facc15" : themeOverride.accent === "cyan" ? "#00f0ff" : "#10b981"}`,
                          }}
                          animate={reducedMotion ? {} : { y: ["0%", "100%"], opacity: [1, 0.6, 1] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
                        />
                      </motion.div>
                    )}

                    {/* Card */}
                    <motion.div
                      whileHover={{
                        y: -3,
                        borderColor: themeOverride.glow,
                        boxShadow: `0 0 40px ${themeOverride.glow}, 0 12px 30px rgba(0,0,0,0.3)`,
                      }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22 }}
                      className={`group relative h-full min-w-0 max-w-full glass rounded-2xl border p-4 sm:p-6 transition-all duration-300 flex flex-col overflow-hidden`}
                      style={{
                        borderColor: isGrad ? "rgba(250,204,21,0.2)" : "rgba(0,240,255,0.15)",
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.05)`,
                      }}
                    >
                      {/* Gradient header background */}
                      <div className="absolute top-0 left-0 right-0 h-2" style={{ background: themeOverride.gradient }} />

                      {/* Animated border on hover */}
                      <motion.div
                        className="absolute inset-0 rounded-2xl pointer-events-none"
                        animate={{
                          opacity: [0, 0.4, 0],
                          borderColor: [themeOverride.glow, themeOverride.glow, themeOverride.glow],
                        }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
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
                            className="absolute w-1 h-1 rounded-full pointer-events-none"
                            style={{
                              background: themeOverride.glow.replace("0.4", "0.7"),
                              left: `${15 + idx * 30}%`,
                              top: `${20 + idx * 25}%`,
                            }}
                            animate={reducedMotion ? {} : { scale: [0.5, 1, 0.5], opacity: [0.3, 0.8, 0.3] }}
                            transition={{ duration: 2 + idx * 0.5, repeat: Infinity, delay: idx * 0.3, ease: "easeInOut" }}
                          />
                        ))}
                      </motion.div>

                      {/* Header row */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
                        className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4 mb-2 sm:mb-3 relative z-10 min-w-0"
                      >
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                          <motion.div
                            whileHover={{ scale: 1.15, rotate: 5 }}
                            transition={{ type: "spring", stiffness: 300, damping: 15 }}
                            className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center shrink-0 relative"
                            style={{ background: isGrad ? "rgba(250,204,21,0.15)" : "rgba(0,240,255,0.1)", border: `1px solid ${isGrad ? "rgba(250,204,21,0.3)" : "rgba(0,240,255,0.25)"}` }}
                          >
                            <Icon
                              className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                                isGrad ? "text-yellow-300" : "text-cyan-300"
                              } relative z-10`}
                            />
                            <motion.div
                              className="absolute inset-0 rounded-lg pointer-events-none"
                              animate={reducedMotion ? {} : { scale: [1, 1.3], opacity: [0.4, 0] }}
                              transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                              style={{ border: `1px solid ${isGrad ? "rgba(250,204,21,0.5)" : "rgba(0,240,255,0.5)"}` }}
                            />
                          </motion.div>
                          <h3 className="min-w-0 break-words font-display text-base sm:text-lg lg:text-xl font-bold text-white leading-snug">
                            {item.title}
                          </h3>
                        </div>
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 + i * 0.05 }}
                          whileHover={{ scale: 1.05, rotate: 2 }}
                          className={`self-start max-w-full rounded-full border px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono2 text-[9px] sm:text-[10px] tracking-widest uppercase shrink-0 ${
                            isGrad
                              ? "border-yellow-400/50 text-yellow-300 bg-yellow-400/10"
                              : "border-cyan-400/40 text-cyan-300 bg-cyan-400/5"
                          }`}
                          style={{
                            boxShadow: isGrad ? "0 0 16px rgba(255,215,0,0.3)" : "0 0 16px rgba(0,240,255,0.2)",
                          }}
                        >
                          {isGrad && (
                            <motion.span
                              animate={reducedMotion ? {} : { rotate: [0, 15, -15, 0] }}
                              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                              className="inline-block mr-1"
                            >
                              <Sparkles className="w-3 h-3" />
                            </motion.span>
                          )}
                          {item.date}
                        </motion.span>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.05, duration: 0.4 }}
                        className="font-mono2 text-[10px] sm:text-xs text-slate-500 mb-3 sm:mb-4 relative z-10"
                      >
                        {item.org}
                      </motion.div>

                      <motion.ul
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.05, duration: 0.4, staggerChildren: 0.06 }}
                        className="space-y-1.5 sm:space-y-2 relative z-10"
                      >
                        {item.points.map((p, pi) => (
                          <motion.li
                            key={p}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                            className="flex items-start gap-2 sm:gap-2.5 text-xs sm:text-sm text-slate-400 leading-relaxed"
                          >
                            <motion.div
                              whileHover={{ scale: 1.2, rotate: 180 }}
                              transition={{ type: "spring", stiffness: 400, damping: 17 }}
                              className={`w-3 h-3 sm:w-3.5 sm:h-3.5 mt-0.5 sm:mt-1 shrink-0 flex-shrink-0 ${
                                isGrad ? "text-yellow-400" : "text-cyan-400"
                              }`}
                            >
                              <Check />
                            </motion.div>
                            <span className="min-w-0 break-words">{p}</span>
                          </motion.li>
                        ))}
                      </motion.ul>
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}