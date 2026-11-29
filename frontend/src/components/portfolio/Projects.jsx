import { useRef } from "react";
import { motion } from "framer-motion";
import { HardHat, Truck, CalendarCheck, GraduationCap, Github, ArrowUpRight, Sparkles, Layers, Database, Globe, Zap } from "lucide-react";
import { Reveal, SectionHead } from "./Section";
import { useScrollTrigger, useReducedMotion } from "./ScrollTrigger";
import { PROJECTS } from "../../data/portfolio";

const ICONS = { helmet: HardHat, truck: Truck, calendar: CalendarCheck, school: GraduationCap };
const TAG_ICONS = { layers: Layers, database: Database, globe: Globe, zap: Zap };

// Per-project color themes
const PROJECT_THEMES = [
  { accent: "cyan", glow: "rgba(0, 240, 255, 0.35)", gradient: "from-cyan-500/20 via-blue-500/10 to-purple-500/20" },
  { accent: "purple", glow: "rgba(168, 85, 247, 0.35)", gradient: "from-purple-500/20 via-pink-500/10 to-red-500/20" },
  { accent: "emerald", glow: "rgba(16, 185, 129, 0.35)", gradient: "from-emerald-500/20 via-teal-500/10 to-cyan-500/20" },
  { accent: "orange", glow: "rgba(249, 115, 22, 0.35)", gradient: "from-orange-500/20 via-red-500/10 to-pink-500/20" },
];

export default function Projects() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const { ref: gridRef, isVisible, progress } = useScrollTrigger({
    threshold: Array.from({ length: 21 }, (_, i) => i / 20),
    triggerOnce: false,
  });

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-20 sm:py-28 overflow-hidden"
      data-testid="projects-section"
    >
      {/* Ambient glow with parallax */}
      <motion.div
        style={{ x: progress ? progress * 20 : 0, y: progress ? progress * -30 : 0 }}
        animate={reducedMotion ? {} : { x: [0, 15, 0], y: [0, -15, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-0 bottom-1/3 w-96 h-96 rounded-full bg-blue-500/5 blur-[130px] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <Reveal>
          <SectionHead
            index="04"
            eyebrow="Portfolio"
            title="Projects"
            sub="Full-stack systems I've built and shipped — campus information systems, marketplace, fleet management, and booking."
          />
        </Reveal>

        {/* Grid: 1 col on xs, 2 col on sm–lg, 4 col on xl */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 lg:gap-6"
          style={{ opacity: isVisible ? 1 : 0, transform: isVisible ? "translateY(0)" : "translateY(40px)" }}
        >
          {PROJECTS.map((p, i) => {
            const Icon = ICONS[p.icon] || HardHat;
            const theme = PROJECT_THEMES[i % PROJECT_THEMES.length];
            const cardRef = useRef(null);

            return (
              <Reveal key={p.title} delay={i * 0.08} className="h-full">
                <motion.article
                  ref={cardRef}
                  data-testid={`project-card-${i}`}
                  whileHover={{
                    y: -10,
                    borderColor: theme.glow,
                    boxShadow: `0 0 60px ${theme.glow}, 0 20px 40px rgba(0,0,0,0.3)`,
                    scale: 1.015,
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  className="group relative h-full glass rounded-2xl overflow-hidden transition-all duration-300 flex flex-col touch-target"
                  style={{
                    border: `1px solid ${theme.glow.replace("0.35", "0.15")}`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.05)`,
                  }}
                >
                  {/* Animated border on hover */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    animate={{
                      opacity: [0, 0.4, 0],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    style={{ border: `1px solid ${theme.glow}`, borderWidth: "1px" }}
                  />

                  {/* "Latest" ribbon with animation */}
                  {p.badge && (
                    <motion.div
                      data-testid={`project-badge-${i}`}
                      initial={{ scale: 0.8, rotate: -5, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.3 + i * 0.1 }}
                      whileHover={{ scale: 1.05, rotate: 2 }}
                      className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono2 text-[9px] sm:text-[10px] tracking-widest uppercase text-yellow-300 shadow-[0_0_16px_rgba(255,215,0,0.3)] backdrop-blur"
                      style={{
                        borderColor: "rgba(255,215,0,0.5)",
                        backgroundColor: "rgba(3,5,9,0.85)",
                      }}
                    >
                      <motion.span
                        animate={reducedMotion ? {} : { rotate: [0, 15, -15, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Sparkles className="w-3 h-3" />
                      </motion.span>
                      {p.badge}
                    </motion.div>
                  )}

                  {/* Card header / icon area with gradient background */}
                  <div className="relative h-32 sm:h-36 xl:h-32 flex items-center justify-center overflow-hidden border-b">
                    <div className="absolute inset-0" style={{ background: theme.gradient }} />
                    {/* Grid background */}
                    <div
                      className="absolute inset-0 opacity-[0.1]"
                      style={{
                        backgroundImage:
                          "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
                        backgroundSize: "30px 30px",
                      }}
                    />
                    {/* Floating particles */}
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      animate={reducedMotion ? {} : { opacity: [0.3, 0.7, 0.3] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      {[...Array(5)].map((_, idx) => (
                        <motion.div
                          key={idx}
                          className="absolute w-1 h-1 rounded-full"
                          style={{
                            left: `${10 + idx * 18}%`,
                            top: `${15 + idx * 15}%`,
                            background: theme.glow,
                          }}
                          animate={reducedMotion ? {} : { scale: [0.3, 1, 0.3], opacity: [0.2, 0.8, 0.2] }}
                          transition={{ duration: 2 + idx * 0.3, repeat: Infinity, delay: idx * 0.2, ease: "easeInOut" }}
                        />
                      ))}
                    </motion.div>
                    {/* Glow behind icon */}
                    <motion.div
                      className="absolute w-24 h-24 rounded-full blur-[40px] transition-all duration-700"
                      style={{ background: theme.glow }}
                      whileHover={{ scale: 1.3, opacity: 0.6 }}
                    />
                    <motion.div
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                      className="relative w-10 h-10 sm:w-12 sm:h-12 text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)] transition-transform duration-500"
                    >
                      <Icon />
                    </motion.div>
                  </div>

                  {/* Card body */}
                  <div className="p-4 sm:p-5 xl:p-4 flex flex-col flex-1 relative z-10">
                    <motion.h3
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
                      className="font-display text-base sm:text-lg xl:text-base font-bold text-white mb-1.5 sm:mb-2 leading-snug"
                    >
                      {p.title}
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.05, duration: 0.4 }}
                      className="text-slate-400 text-xs sm:text-sm xl:text-xs leading-relaxed flex-1"
                    >
                      {p.desc}
                    </motion.p>

                    {/* Tech tags with icons and stagger */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.05, duration: 0.4, staggerChildren: 0.04 }}
                      className="flex flex-wrap gap-1 sm:gap-1.5 mt-3 sm:mt-4"
                    >
                      {p.tags.map((t, ti) => {
                        const TagIcon = TAG_ICONS[t.toLowerCase().replace(/\s+/g, "")] || null;
                        return (
                          <motion.span
                            key={t}
                            initial={{ scale: 0.7, opacity: 0, rotate: -10 }}
                            animate={{ scale: 1, opacity: 1, rotate: 0 }}
                            whileHover={{ scale: 1.08, y: -2 }}
                            transition={{ type: "spring", stiffness: 300, damping: 18 }}
                            className="inline-flex items-center gap-1 rounded-full border px-2 sm:px-2.5 py-0.5 font-mono2 text-[9px] sm:text-[10px] transition-all cursor-default"
                            style={{
                              borderColor: theme.glow.replace("0.35", "0.3"),
                              color: theme.accent === "cyan" ? "#00f0ff" : theme.accent === "purple" ? "#a855f7" : theme.accent === "emerald" ? "#10b981" : "#f97316",
                              backgroundColor: theme.glow.replace("0.35", "0.08"),
                            }}
                          >
                            {TagIcon && <TagIcon className="w-2.5 h-2.5" />}
                            {t}
                          </motion.span>
                        );
                      })}
                    </motion.div>

                    {/* Links */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.05, duration: 0.4 }}
                      className="flex gap-3 sm:gap-4 mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-white/5"
                    >
                      {p.links.map((l) => (
                        <motion.a
                          key={l.label}
                          data-testid={`project-${i}-link-${l.label.toLowerCase()}`}
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          whileHover={{ x: 3 }}
                          whileTap={{ scale: 0.95 }}
                          className="inline-flex items-center gap-1 sm:gap-1.5 font-mono2 text-[10px] sm:text-xs text-slate-300 hover:text-cyan-300 transition-colors touch-target"
                        >
                          {l.label === "Code" ? (
                            <Github className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          )}
                          {l.label}
                        </motion.a>
                      ))}
                    </motion.div>
                  </div>
                </motion.article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
