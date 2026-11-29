import { useRef } from "react";
import { GraduationCap, Building2, GitBranch, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, SectionHead } from "./Section";
import { useScrollTrigger, useReducedMotion } from "./ScrollTrigger";
import { TIMELINE } from "../../data/portfolio";

const ICONS = { grad: GraduationCap, building: Building2, branch: GitBranch };

// Per-item color themes
const ITEM_THEMES = [
  { accent: "gold", glow: "rgba(250, 204, 21, 0.4)", gradient: "from-yellow-500/20 via-amber-500/10 to-orange-500/20" },
  { accent: "cyan", glow: "rgba(0, 240, 255, 0.4)", gradient: "from-cyan-500/20 via-blue-500/10 to-purple-500/20" },
  { accent: "emerald", glow: "rgba(16, 185, 129, 0.4)", gradient: "from-emerald-500/20 via-teal-500/10 to-cyan-500/20" },
];

export default function Experience() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const { ref: timelineRef, isVisible, progress } = useScrollTrigger({
    threshold: Array.from({ length: 21 }, (_, i) => i / 20),
    triggerOnce: false,
  });

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-20 sm:py-28 overflow-hidden"
      data-testid="experience-section"
    >
      {/* Ambient glows with subtle parallax */}
      <motion.div
        style={{ x: progress ? progress * 20 : 0, y: progress ? progress * -30 : 0 }}
        animate={reducedMotion ? {} : { x: [0, 15, 0], y: [0, -15, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-0 top-1/2 w-80 h-80 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -translate-y-1/2"
      />
      <motion.div
        style={{ x: progress ? progress * -15 : 0, y: progress ? progress * 25 : 0 }}
        animate={reducedMotion ? {} : { x: [0, -10, 0], y: [0, 12, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute right-0 bottom-1/4 w-64 h-64 rounded-full bg-emerald-500/4 blur-[100px] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <Reveal>
          <SectionHead
            index="03"
            eyebrow="Track Record"
            title="Experience & Education"
            sub="A BSIT degree in hand, real training on the resume, and the systems I've shipped along the way."
          />
        </Reveal>

        {/* Timeline container */}
        <div ref={timelineRef} className="relative pl-6 sm:pl-10" style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? "translateY(0)" : "translateY(30px)" }}>
          {/* Vertical line with animated gradient */}
          <motion.div
            className="absolute left-[5px] sm:left-[9px] top-2 bottom-2 w-px"
            animate={reducedMotion ? {} : { opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{ background: "linear-gradient(to bottom, rgba(0,240,255,0.6), rgba(168,85,247,0.4), rgba(16,185,129,0.6))" }}
          />

          {/* Floating particles along timeline */}
          <motion.div
            className="absolute left-[5px] sm:left-[9px] top-0 bottom-0 w-px pointer-events-none"
            animate={reducedMotion ? {} : { opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            {[...Array(8)].map((_, idx) => (
              <motion.div
                key={idx}
                className="absolute w-1.5 h-1.5 rounded-full"
                style={{
                  left: "-3px",
                  top: `${10 + idx * 11}%`,
                  background: idx % 3 === 0 ? "rgba(0,240,255,0.8)" : idx % 3 === 1 ? "rgba(250,204,21,0.8)" : "rgba(16,185,129,0.8)",
                }}
                animate={reducedMotion ? {} : { scale: [0.2, 1, 0.2], opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 2 + idx * 0.3, repeat: Infinity, delay: idx * 0.25, ease: "easeInOut" }}
              />
            ))}
          </motion.div>

          <div className="space-y-8 sm:space-y-10">
            {TIMELINE.map((item, i) => {
              const Icon = ICONS[item.icon];
              const theme = ITEM_THEMES[i % ITEM_THEMES.length];
              const isGrad = item.graduate;
              const themeOverride = isGrad
                ? { accent: "gold", glow: "rgba(250, 204, 21, 0.4)", gradient: "from-yellow-500/20 via-amber-500/10 to-orange-500/20" }
                : theme;
              const cardRef = useRef(null);

              return (
                <Reveal key={item.title} delay={i * 0.08}>
                  <div className="relative" data-testid={`timeline-item-${i}`}>
                    {/* Timeline dot with animated glow */}
                    <motion.div
                      className={`absolute -left-6 sm:-left-10 top-4 sm:top-5 w-3.5 h-3.5 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center relative ${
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
                        animate={reducedMotion ? {} : { scale: [1, 2], opacity: [0.5, 0] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3, ease: "easeOut" }}
                        style={{ border: `2px solid ${isGrad ? "rgba(250,204,21,0.6)" : "rgba(0,240,255,0.6)"}` }}
                      />
                    </motion.div>

                    {/* Card */}
                    <motion.div
                      ref={cardRef}
                      whileHover={{
                        y: -4,
                        borderColor: themeOverride.glow,
                        boxShadow: `0 0 40px ${themeOverride.glow}, 0 12px 30px rgba(0,0,0,0.3)`,
                        scale: 1.01,
                      }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22 }}
                      className={`group relative h-full glass rounded-2xl border p-4 sm:p-6 transition-all duration-300 flex flex-col overflow-hidden touch-target`}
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
                        className="flex flex-col xs:flex-row xs:flex-wrap xs:items-start xs:justify-between gap-2 sm:gap-3 mb-2 sm:mb-3 relative z-10"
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
                          <h3 className="font-display text-base sm:text-lg lg:text-xl font-bold text-white leading-snug">
                            {item.title}
                          </h3>
                        </div>
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 + i * 0.05 }}
                          whileHover={{ scale: 1.05, rotate: 2 }}
                          className={`self-start rounded-full border px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono2 text-[9px] sm:text-[10px] tracking-widest uppercase shrink-0 touch-target ${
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
                            <span>{p}</span>
                          </motion.li>
                        ))}
                      </motion.ul>
                    </motion.div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}