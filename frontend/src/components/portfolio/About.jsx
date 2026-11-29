// src/components/portfolio/About.jsx
import { useRef, useEffect } from "react";
import { animate, motion, useInView } from "framer-motion";
import { GraduationCap, Target, Award, Code, Users, Globe } from "lucide-react";
import { Reveal, SectionHead, EASE } from "./Section";
import { useScrollTrigger, useReducedMotion, useScrollProgress } from "./ScrollTrigger";
import { STATS, SKILL_BARS, TAG_GROUPS } from "../../data/portfolio";

const TAG_COLORS = {
  cyan: "border-cyan-400/30 text-cyan-200 bg-cyan-400/5",
  red: "border-red-400/30 text-red-300 bg-red-400/5",
  purple: "border-purple-400/30 text-purple-200 bg-purple-400/5",
  gold: "border-yellow-400/30 text-yellow-200 bg-yellow-400/5",
  green: "border-emerald-400/30 text-emerald-200 bg-emerald-400/5",
};

const STAT_ICONS = [Target, Award, Code, Globe];

function CountUp({ value, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, value, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

export default function About() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const scrollProgress = useScrollProgress();
  const { ref: leftColRef, isVisible: leftVisible, progress: leftProgress } = useScrollTrigger({
    threshold: Array.from({ length: 21 }, (_, i) => i / 20),
    triggerOnce: false,
  });
  const { ref: rightColRef, isVisible: rightVisible } = useScrollTrigger({
    threshold: 0.1,
    triggerOnce: true,
  });

  // Subtle parallax for ambient glows based on scroll
  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
  }, [scrollProgress, reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-20 lg:py-28 overflow-hidden"
      data-testid="about-section"
    >
      {/* Ambient glows with subtle parallax */}
      <motion.div
        style={{ x: scrollProgress ? scrollProgress * 20 : 0, y: scrollProgress ? scrollProgress * -30 : 0 }}
        animate={reducedMotion ? {} : { x: [0, 15, 0], y: [0, -15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-0 top-1/3 w-56 h-56 sm:w-96 sm:h-96 rounded-full bg-purple-500/5 blur-[80px] sm:blur-[130px] pointer-events-none"
      />
      <motion.div
        style={{ x: scrollProgress ? scrollProgress * -15 : 0, y: scrollProgress ? scrollProgress * 25 : 0 }}
        animate={reducedMotion ? {} : { x: [0, -10, 0], y: [0, 12, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute left-0 bottom-1/4 w-48 h-48 sm:w-80 sm:h-80 rounded-full bg-cyan-500/4 blur-[80px] pointer-events-none"
      />

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-5">
        <Reveal>
          <SectionHead
            index="01"
            eyebrow="Who I Am"
            title={<>Builder. Learner. <span className="text-cyan-300">Vibe Coder.</span></>}
          />
        </Reveal>

        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 mt-8 sm:mt-10 lg:mt-0"
          style={{ opacity: leftVisible && rightVisible ? 1 : 0, transform: leftVisible && rightVisible ? "translateY(0)" : "translateY(30px)" }}
        >
          {/* Left column */}
          <div ref={leftColRef} className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              {/* Graduation badge — enhanced with animation */}
              <motion.div
                whileHover={{ scale: 1.02, borderColor: "rgba(250,204,21,0.6)" }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="flex items-center gap-3 rounded-xl border border-yellow-400/30 bg-yellow-400/5 px-3 sm:px-4 py-2.5 sm:py-3 mb-5 sm:mb-6 w-full sm:w-auto sm:inline-flex touch-target"
              >
                <motion.span
                  animate={reducedMotion ? {} : { rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300 shrink-0" />
                </motion.span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-yellow-200">
                    BSIT Graduate — Class of 2026
                  </p>
                  <p className="font-mono2 text-[10px] sm:text-[11px] text-slate-500 break-words">
                    Bukidnon State University · Milestone unlocked
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
                className="space-y-3 sm:space-y-4 text-slate-400 text-[13px] sm:text-base leading-relaxed break-words"
              >
                <p>
                  I'm <strong className="text-slate-200">John Symaiah M. Dagooc</strong>, a freshly
                  minted <strong className="text-slate-200">BSIT graduate</strong> from{" "}
                  <strong className="text-slate-200">Bukidnon State University</strong> who secures
                  networks by day and ships full-stack web, mobile, and AI projects the rest of the time.
                </p>
                <p>
                  Whether it's a Laravel backend with clean REST APIs, a React/Capacitor app packaged
                  for Android, a fine-tuned model, or a Cisco network topology, I bring the same
                  energy: figure it out fast, make it work, make it elegant.
                </p>
                <p>
                  My real-world training as a{" "}
                  <strong className="text-slate-200">System Integrator Trainee</strong> at Project
                  Moonshot IT Solutions taught me to read a system end to end — gathering requirements,
                  spotting bottlenecks, and revising workflows as things change.
                </p>
              </motion.div>
            </motion.div>

            {/* Stats grid — enhanced with scroll-triggered animations and icons */}
            <motion.div
              ref={leftColRef}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.4, duration: 0.7, ease: EASE }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 mt-7 sm:mt-10"
              style={{ willChange: "transform, opacity" }}
            >
              {STATS.map((s, i) => {
                const StatIcon = STAT_ICONS[i % STAT_ICONS.length];
                const theme = s.gold ? "gold" : "cyan";
                return (
                  <Reveal key={s.label} delay={i * 0.07}>
                    <motion.div
                      data-testid={`stat-${s.label.toLowerCase().replace(/\s+/g, "-")}`}
                      whileHover={{
                        scale: 1.05,
                        borderColor: theme === "gold" ? "rgba(250,204,21,0.5)" : "rgba(0,240,255,0.5)",
                        boxShadow: theme === "gold"
                          ? "0 0 40px rgba(250,204,21,0.2)"
                          : "0 0 40px rgba(0,240,255,0.15)",
                      }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="glass border rounded-xl px-2 py-3 sm:p-4 text-center min-w-0 relative overflow-hidden touch-target"
                      style={{
                        borderColor: theme === "gold" ? "rgba(250,204,21,0.15)" : "rgba(0,240,255,0.15)",
                      }}
                    >
                      {/* Animated border on hover */}
                      <motion.div
                        className="absolute inset-0 rounded-xl pointer-events-none"
                        animate={{ opacity: [0, 0.3, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                        style={{ border: `1px solid ${theme === "gold" ? "rgba(250,204,21,0.4)" : "rgba(0,240,255,0.4)"}` }}
                      />
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20, delay: i * 0.1 }}
                        className="flex items-center justify-center gap-2 mb-2"
                      >
                        <StatIcon
                          className="w-4 h-4 sm:w-5 sm:h-5"
                          style={{ color: theme === "gold" ? "#facc15" : "#00f0ff" }}
                        />
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
                        className={`font-display text-lg sm:text-2xl lg:text-3xl font-black ${
                          s.gold ? "text-yellow-300" : "text-cyan-300"
                        }`}
                      >
                        <CountUp value={s.value} suffix={s.suffix} />
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 + i * 0.05, duration: 0.4 }}
                        className="font-mono2 text-[8px] sm:text-[10px] tracking-wide sm:tracking-widest uppercase text-slate-500 mt-0.5 sm:mt-1 leading-tight break-words"
                      >
                        {s.label}
                      </motion.div>
                    </motion.div>
                  </Reveal>
                );
              })}
            </motion.div>

            {/* Skill bars — enhanced with scroll-triggered fill animations */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.6, duration: 0.7, ease: EASE }}
              className="mt-8 sm:mt-10 space-y-4 sm:space-y-5 w-full"
            >
              {SKILL_BARS.map((s, i) => (
                <Reveal key={s.name} delay={i * 0.05}>
                  <div className="w-full">
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03, duration: 0.3 }}
                      className="flex items-center justify-between gap-3 font-mono2 text-[10px] sm:text-xs text-slate-400 mb-1 sm:mb-1.5"
                    >
                      <span className="truncate min-w-0 flex-1">{s.name}</span>
                      <span
                        className={`shrink-0 tabular-nums ${s.gold ? "text-yellow-300" : "text-cyan-300"}`}
                      >
                        {s.pct}%
                      </span>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, scaleX: 0.95 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      transition={{ delay: i * 0.03, duration: 0.3 }}
                      className="h-2 sm:h-1.5 w-full rounded-full bg-white/5 overflow-hidden relative"
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${s.pct}%` }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{ duration: 1.4, delay: 0.2 + i * 0.08, ease: EASE }}
                        className={`h-full rounded-full relative overflow-hidden ${
                          s.gold
                            ? "bg-gradient-to-r from-yellow-500 to-amber-300"
                            : "bg-gradient-to-r from-cyan-400 to-blue-600"
                        }`}
                      >
                        {/* Shimmer effect */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          initial={{ x: "-100%" }}
                          animate={{ x: "200%" }}
                          transition={{ duration: 1.5, delay: 1.6 + i * 0.1, ease: "easeInOut", repeat: Infinity }}
                        />
                        {/* Glow particles on the bar */}
                        <motion.div
                          className="absolute inset-0 pointer-events-none"
                          animate={reducedMotion ? {} : { opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        >
                          {[...Array(3)].map((_, idx) => (
                            <motion.div
                              key={idx}
                              className="absolute top-0 bottom-0 w-px rounded-full"
                              style={{
                                left: `${20 + idx * 25}%`,
                                background: s.gold ? "rgba(250,204,21,0.6)" : "rgba(0,240,255,0.6)",
                              }}
                              animate={reducedMotion ? {} : { scaleY: [0.5, 1, 0.5] }}
                              transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.2, ease: "easeInOut" }}
                            />
                          ))}
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  </div>
                </Reveal>
              ))}
            </motion.div>
          </div>

          {/* Right column */}
          <div ref={rightColRef} className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.3, duration: 0.7, ease: EASE }}
            >
              {/* Code block — enhanced with typing animation and scroll parallax */}
              <motion.div
                whileHover={{ y: -2, boxShadow: "0 20px 60px rgba(0,0,0,0.3), 0 0 40px rgba(0,240,255,0.1)" }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="glass border border-cyan-500/20 rounded-xl overflow-hidden mb-6 sm:mb-8 w-full max-w-full relative touch-target"
              >
                {/* Floating corner accents */}
                <motion.div
                  className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 pointer-events-none"
                  animate={reducedMotion ? {} : { borderColor: ["rgba(0,240,255,0.3)", "rgba(0,240,255,0.6)", "rgba(0,240,255,0.3)"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{ borderColor: "rgba(0,240,255,0.3)" }}
                />
                <motion.div
                  className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 pointer-events-none"
                  animate={reducedMotion ? {} : { borderColor: ["rgba(0,240,255,0.3)", "rgba(0,240,255,0.6)", "rgba(0,240,255,0.3)"] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                  style={{ borderColor: "rgba(0,240,255,0.3)" }}
                />
                <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-white/5 bg-white/[0.03]">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                  <span className="ml-2 font-mono2 text-[11px] text-slate-500">about.json</span>
                </div>
                <div className="p-3.5 sm:p-5 font-mono2 text-[10.5px] sm:text-[12px] lg:text-[13px] leading-relaxed overflow-x-auto max-w-full">
                  <div className="min-w-0">
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5, duration: 0.3 }}
                      className="text-purple-300"
                    >
                      const
                    </motion.span>{" "}
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.55, duration: 0.3 }}
                      className="text-cyan-300"
                    >
                      dev
                    </motion.span>{" "}
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6, duration: 0.3 }}
                      className="text-slate-500"
                    >
                      {"= {{"}</motion.span>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.65, duration: 0.4, staggerChildren: 0.05 }}
                      className="pl-3 sm:pl-4 text-slate-400"
                    >
                      <motion.div className="truncate">name: <span className="text-cyan-200">"John Symaiah M. Dagooc"</span>,</motion.div>
                      <motion.div className="truncate">role: <span className="text-cyan-200">"Full-Stack Developer & Systems Integrator"</span>,</motion.div>
                      <motion.div className="truncate">status: <span className="text-yellow-300">"BSIT Graduate · 2026"</span>,</motion.div>
                      <motion.div className="truncate">stack: [<span className="text-purple-300">"Laravel", "React", "Firebase"</span>],</motion.div>
                      <motion.div className="truncate">certs: [<span className="text-purple-300">"CCNA ITN", "CCNA SRWE"</span>],</motion.div>
                      <motion.div className="truncate">motto: <span className="text-cyan-200">"Code. Ship. Rep."</span></motion.div>
                    </motion.div>
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.2, duration: 0.3 }}
                      className="text-slate-500"
                    >
                      {"};"}"</motion.span>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.3, duration: 0.4 }}
                      className="text-slate-600 mt-1 text-[9.5px] sm:text-[11px] truncate"
                    >
                      {"// Shipping real systems for Philippine businesses & BukSU."}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Tag groups — enhanced with staggered animations and interactive effects */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.5, duration: 0.7, ease: EASE }}
            >
              {TAG_GROUPS.map((g, gi) => (
                <Reveal key={g.title} delay={gi * 0.06}>
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: gi * 0.08, duration: 0.4 }}
                    className="mb-5 sm:mb-6"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                      className="font-mono2 text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.25em] uppercase text-slate-500 mb-2 sm:mb-2.5 flex items-center gap-2"
                    >
                      <motion.div
                        className="w-1.5 h-1.5 rounded-full"
                        animate={reducedMotion ? {} : { scale: [1, 1.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: gi * 0.3, ease: "easeInOut" }}
                        style={{ background: g.color === "cyan" ? "#00f0ff" : g.color === "gold" ? "#facc15" : g.color === "purple" ? "#a855f7" : g.color === "red" ? "#ef4444" : "#10b981" }}
                      />
                      {g.title}
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ staggerChildren: 0.04, delayChildren: 0.1 }}
                      className="flex flex-wrap gap-1.5 sm:gap-2"
                    >
                      {g.tags.map((t, ti) => (
                        <motion.span
                          key={t}
                          whileHover={{
                            scale: 1.08,
                            y: -2,
                            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                            borderColor: TAG_COLORS[g.color].split(" ")[0].replace("border-", "").replace("/30", "/60"),
                          }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 400, damping: 18 }}
                          className={`rounded-full border px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono2 text-[10px] sm:text-[11px] ${TAG_COLORS[g.color]} cursor-default touch-target`}
                        >
                          {t}
                        </motion.span>
                      ))}
                    </motion.div>
                  </motion.div>
                </Reveal>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}