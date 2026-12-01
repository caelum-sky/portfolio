import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileDown, ExternalLink, FileText, Eye, X, Download, CheckCircle2, MapPin, Briefcase, GraduationCap, Code2, Database, Zap, Globe, CalendarCheck, BadgeCheck, Lock } from "lucide-react";
import { toast } from "sonner";
import { SectionHead } from "./Section";
import { RESUME_URL } from "../../data/portfolio";
import { useReducedMotion } from "./ScrollTrigger";

const API = (import.meta.env.VITE_BACKEND_URL || "") + "/api";

const HIGHLIGHTS = [
  { icon: GraduationCap, label: "Education", value: "BSIT Graduate, Bukidnon State University — Class of 2026, Dean's Lister" },
  { icon: Briefcase, label: "Projects", value: "4 production systems shipped: SIS, BuildHub, Motorpool, BookMe" },
  { icon: CheckCircle2, label: "Certifications", value: "2× Cisco CCNA · TOPCIT Level 2 · Wadhwani Job Ready" },
  { icon: Code2, label: "Stack", value: "Laravel, React, Node/Express, Firebase, Capacitor, PyTorch" },
];

const RESUME_SECTIONS = [
  {
    title: "Summary",
    content: "Full-Stack & AI Developer with a BSIT degree and 4 production systems shipped. Specializes in building scalable web applications, real-time systems, and ML-powered features. Proven track record delivering campus information systems, marketplace platforms, and fleet management solutions.",
  },
  {
    title: "Technical Skills",
    items: [
      { category: "Frontend", skills: ["React 18/19", "TypeScript", "Tailwind CSS", "Framer Motion", "Vite", "Capacitor"] },
      { category: "Backend", skills: ["Laravel 10+", "Node.js/Express", "REST APIs", "GraphQL", "WebSockets", "Queue Workers"] },
      { category: "Database", skills: ["PostgreSQL", "MySQL", "Firebase", "Redis", "Prisma", "Eloquent ORM"] },
      { category: "AI/ML", skills: ["PyTorch", "TensorFlow", "Transformers", "Computer Vision", "NLP", "Model Deployment"] },
      { category: "DevOps", skills: ["Docker", "CI/CD", "Linux", "Nginx", "Vercel", "AWS Basics"] },
      { category: "Networking", skills: ["Cisco CCNA", "Routing & Switching", "VLANs", "OSPF/EIGRP", "Network Security"] },
    ],
  },
  {
    title: "Experience",
    items: [
      {
        role: "Full-Stack Developer (Freelance/Projects)",
        period: "2023 — Present",
        company: "Various Clients & Capstone Projects",
        points: [
          "Built Student Information System (SIS) serving 5,000+ students — Laravel + React + MySQL",
          "Developed BuildHub marketplace connecting 200+ contractors — Real-time chat, payments, Firebase",
          "Created BuKSU Motorpool fleet management — GPS tracking, maintenance scheduling, reports",
          "Shipped BookMe appointment booking system — Calendar sync, notifications, multi-tenant",
        ],
      },
      {
        role: "IT Intern",
        period: "2024 — 2025",
        company: "Bukidnon State University - MIS Office",
        points: [
          "Maintained campus network infrastructure (200+ endpoints, VLAN segmentation)",
          "Assisted in SIS deployment and user training for faculty/staff",
          "Automated report generation with Python scripts reducing manual work by 60%",
        ],
      },
    ],
  },
  {
    title: "Education & Certifications",
    items: [
      { degree: "Bachelor of Science in Information Technology", school: "Bukidnon State University", year: "2022 — 2026", honors: "Dean's Lister · Cum Laude" },
      { cert: "Cisco CCNAv7: Introduction to Networks", issuer: "Cisco Networking Academy", date: "2024" },
      { cert: "Cisco CCNAv7: Switching, Routing & Wireless", issuer: "Cisco Networking Academy", date: "2025" },
      { cert: "TOPCIT Level 2 (IT Competency)", issuer: "IPA Korea", date: "2025" },
      { cert: "Wadhwani Job Ready Graduate", issuer: "Wadhwani Foundation", date: "2025" },
    ],
  },
];

export default function Resume() {
  const reducedMotion = useReducedMotion();
  const [resumeUrl, setResumeUrl] = useState(RESUME_URL);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Fetch latest uploaded resume
  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/files/latest`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data.resume_url) {
          setResumeUrl(data.resume_url);
        }
      })
      .catch(() => {}); // Silently fall back to default
    return () => { cancelled = true; };
  }, []);

  const closePreview = () => setPreviewOpen(false);

  // Handle preview open with loading state
  const openPreview = () => {
    setIsLoading(true);
    setLoadError(false);
    setPreviewOpen(true);
  };

  // Handle iframe load
  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  // Handle iframe error (can't reliably detect, but set a timeout as fallback)
  const handleIframeError = () => {
    setIsLoading(false);
    setLoadError(true);
  };

  return (
    <section id="resume" className="relative py-20 sm:py-28 overflow-hidden" data-testid="resume-section">
      {/* Ambient glow */}
      <motion.div
        className="absolute left-0 top-1/3 w-80 h-80 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-5">
        <SectionHead
          index="07"
          eyebrow="Document"
          title="Resume"
          sub="The one-page summary — view it online, download the PDF, or explore the detailed breakdown below."
        />

        {/* Main Resume Card - Document Viewer */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="glass border border-cyan-500/20 rounded-2xl overflow-hidden relative"
        >
          {/* Browser-style header */}
          <div className="flex items-center gap-2 px-4 sm:px-5 py-3 border-b border-white/5 bg-white/[0.03] relative overflow-hidden">
            <motion.div
              className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: "linear-gradient(135deg, rgba(0,240,255,0.04), transparent, rgba(168,85,247,0.04))" }}
            />
            {/* Window controls */}
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 shrink-0" />
            {/* URL bar */}
            <div className="ml-2 flex-1 min-w-0 flex items-center gap-2 px-3 py-1 rounded-full bg-black/30 border border-white/5">
              <Lock className="w-2.5 h-2.5 text-cyan-400 shrink-0" />
              <span className="font-mono2 text-[10px] sm:text-[11px] text-slate-500 truncate">
                john-symaiah-dagooc.resume.pdf
              </span>
            </div>
            <span className="ml-2 font-mono2 text-[9px] sm:text-[10px] text-slate-500 shrink-0 hidden sm:inline">
              v1.0 · 2026
            </span>
          </div>

          {/* Quick Actions Bar */}
          <div className="p-4 sm:p-5 border-b border-white/5 bg-gradient-to-r from-cyan-400/5 to-transparent">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <motion.a
                data-testid="resume-download-button"
                href={resumeUrl}
                download="John_Symaiah_Dagooc_Resume.pdf"
                onClick={() => toast.success("Resume download started")}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 px-4 sm:px-6 py-2.5 sm:py-3 font-mono2 text-[11px] sm:text-xs font-bold tracking-wide text-[#030509] shadow-[0_0_25px_rgba(0,240,255,0.3)] hover:shadow-[0_0_40px_rgba(0,240,255,0.5)] transition-all touch-target"
              >
                <FileDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">Download</span>
              </motion.a>
              <motion.a
                data-testid="resume-view-button"
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/5 px-4 sm:px-6 py-2.5 sm:py-3 font-mono2 text-[11px] sm:text-xs font-bold tracking-wide text-cyan-200 hover:bg-cyan-400/15 transition-all touch-target"
              >
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">View Online</span>
                <span className="sm:hidden">View</span>
              </motion.a>
              <motion.button
                data-testid="resume-preview-button"
                onClick={() => setPreviewOpen(true)}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-purple-400/40 bg-purple-400/5 px-4 sm:px-6 py-2.5 sm:py-3 font-mono2 text-[11px] sm:text-xs font-bold tracking-wide text-purple-200 hover:bg-purple-400/15 transition-all touch-target"
              >
                <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Preview</span>
                <span className="sm:hidden">Preview</span>
              </motion.button>
            </div>
          </div>

          {/* Highlights */}
          <div className="p-5 sm:p-8">
            <div className="flex items-center gap-3 mb-5 sm:mb-6">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.3)" }}
              >
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-300" />
              </motion.div>
              <div className="min-w-0">
                <p className="font-display font-bold text-white text-sm sm:text-base">John Symaiah M. Dagooc</p>
                <p className="font-mono2 text-[10px] sm:text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                  <MapPin className="w-3 h-3" />
                  Bukidnon, Philippines
                  <span className="w-1 h-1 rounded-full bg-slate-500" />
                  <Zap className="w-3 h-3" />
                  Full-Stack & AI Developer
                </p>
              </div>
            </div>

            <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
              {HIGHLIGHTS.map((h, i) => (
                <motion.li
                  key={h.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
                  className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 glass rounded-xl border border-white/5 hover:border-cyan-400/20 transition-all"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-lg flex items-center justify-center" style={{ background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.2)" }}>
                    <h.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono2 text-[9px] sm:text-[10px] text-cyan-400 uppercase tracking-wider mb-0.5">{h.label}</p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{h.value}</p>
                  </div>
                </motion.li>
              ))}
            </ul>

            {/* Section Navigation Tabs */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6" role="tablist" aria-label="Resume sections">
              {RESUME_SECTIONS.map((section, idx) => (
                <motion.button
                  key={section.title}
                  role="tab"
                  aria-selected={activeSection === idx}
                  aria-controls={`resume-panel-${idx}`}
                  id={`resume-tab-${idx}`}
                  onClick={() => setActiveSection(idx)}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + idx * 0.03, duration: 0.3 }}
                  className={`rounded-full px-3 py-1.5 font-mono2 text-[10px] sm:text-xs tracking-widest uppercase transition-all touch-target ${
                    activeSection === idx
                      ? "bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.2)]"
                      : "text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-white/10"
                  }`}
                >
                  {section.title}
                </motion.button>
              ))}
            </div>

            {/* Section Panels */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                id={`resume-panel-${activeSection}`}
                role="tabpanel"
                aria-labelledby={`resume-tab-${activeSection}`}
              >
                {(() => {
                  const section = RESUME_SECTIONS[activeSection];
                  if (section.items) {
                    return (
                      <div className="space-y-4">
                        {section.items.map((item, ii) => (
                          <motion.div
                            key={ii}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 + ii * 0.04, duration: 0.3 }}
                            className="glass border border-white/5 rounded-xl p-4 sm:p-5 hover:border-cyan-400/20 transition-all"
                          >
                            {section.title === "Technical Skills" ? (
                              <div>
                                <p className="font-display text-sm sm:text-base font-bold text-white mb-3 flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                                  {item.category}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {item.skills.map((skill, si) => (
                                    <motion.span
                                      key={skill}
                                      initial={{ scale: 0.8, opacity: 0 }}
                                      animate={{ scale: 1, opacity: 1 }}
                                      transition={{ delay: si * 0.02, duration: 0.2 }}
                                      whileHover={{ scale: 1.05, y: -1 }}
                                      className="rounded-full border px-2.5 py-1 font-mono2 text-[9px] sm:text-[10px] transition-all cursor-default"
                                      style={{
                                        borderColor: "rgba(0,240,255,0.3)",
                                        color: "#00f0ff",
                                        backgroundColor: "rgba(0,240,255,0.08)",
                                      }}
                                    >
                                      {skill}
                                    </motion.span>
                                  ))}
                                </div>
                              </div>
                            ) : section.title === "Experience" ? (
                              <div>
                                <div className="flex items-start gap-3 mb-3">
                                  <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center" style={{ background: "rgba(250,204,21,0.1)", border: "1px solid rgba(250,204,21,0.3)" }}>
                                    <Briefcase className="w-4 h-4 text-yellow-300" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="font-display text-sm sm:text-base font-bold text-white">{item.role}</p>
                                    <p className="font-mono2 text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                      <CalendarCheck className="w-2.5 h-2.5" />
                                      {item.period}
                                      <span className="w-1 h-1 rounded-full bg-slate-500 mx-1" />
                                      {item.company}
                                    </p>
                                  </div>
                                </div>
                                <ul className="space-y-1.5 ml-12 sm:ml-14 border-l border-cyan-400/20 pl-3">
                                  {item.points.map((point, pi) => (
                                    <motion.li
                                      key={point}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: pi * 0.05, duration: 0.3 }}
                                      className="relative text-xs sm:text-sm text-slate-400 leading-relaxed before:absolute before:left-[-10px] before:top-[6px] before:w-2 before:h-2 before:rounded-full before:bg-cyan-400"
                                    >
                                      {point}
                                    </motion.li>
                                  ))}
                                </ul>
                              </div>
                            ) : section.title === "Education & Certifications" ? (
                              <div>
                                {item.degree ? (
                                  <div className="flex items-start gap-3 mb-3">
                                    <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center" style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.3)" }}>
                                      <GraduationCap className="w-4 h-4 text-purple-300" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="font-display text-sm sm:text-base font-bold text-white">{item.degree}</p>
                                      <p className="font-mono2 text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                        <MapPin className="w-2.5 h-2.5" />
                                        {item.school}
                                        <span className="w-1 h-1 rounded-full bg-slate-500 mx-1" />
                                        <CalendarCheck className="w-2.5 h-2.5" />
                                        {item.year}
                                      </p>
                                      {item.honors && <p className="font-mono2 text-[10px] text-yellow-300 mt-1">{item.honors}</p>}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center" style={{ background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.3)" }}>
                                      <BadgeCheck className="w-4 h-4 text-cyan-300" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="font-display text-sm sm:text-base font-bold text-white">{item.cert}</p>
                                      <p className="font-mono2 text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                        <Globe className="w-2.5 h-2.5" />
                                        {item.issuer}
                                        <span className="w-1 h-1 rounded-full bg-slate-500 mx-1" />
                                        <CalendarCheck className="w-2.5 h-2.5" />
                                        {item.date}
                                      </p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-slate-400 text-sm leading-relaxed">{section.content}</p>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    );
                  }
                  return (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1, duration: 0.4 }}
                      className="text-slate-400 text-sm sm:text-base leading-relaxed"
                    >
                      {section.content}
                    </motion.p>
                  );
                })()}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* CTA Section - NEW */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 lg:mt-12 text-center"
        >
          <div className="glass border border-cyan-400/20 rounded-2xl p-6 sm:p-8 lg:p-10 relative overflow-hidden">
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={reducedMotion ? {} : { opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              style={{ background: "linear-gradient(135deg, rgba(0,240,255,0.1), rgba(168,85,247,0.05), rgba(0,240,255,0.1))" }}
            />
            <div className="relative z-10 max-w-xl mx-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 font-mono2 text-[9px] sm:text-[10px] tracking-widest uppercase text-cyan-300 mb-4"
              >
                <CheckCircle2 className="w-3 h-3" />
                Available for opportunities
              </motion.div>
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                className="font-display text-xl sm:text-2xl lg:text-3xl font-black text-white mb-3 leading-tight"
              >
                Ready to build
                <br />
                <span className="text-glow" style={{ color: "#00f0ff" }}>something great?</span>
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="text-slate-400 text-sm sm:text-base mb-6 leading-relaxed max-w-md mx-auto"
              >
                I'm currently open to full-time roles, contract work, and interesting freelance projects. Let's talk about how I can contribute to your team.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4, staggerChildren: 0.08 }}
                className="flex flex-col sm:flex-row gap-3 justify-center"
              >
                <motion.a
                  href="mailto:johndagooc.dev@gmail.com"
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 px-6 py-3 font-mono2 text-sm font-bold tracking-wide text-[#030509] shadow-[0_0_25px_rgba(0,240,255,0.3)] hover:shadow-[0_0_40px_rgba(0,240,255,0.5)] transition-all touch-target"
                >
                  <FileDown className="w-4 h-4" />
                  Email Me
                </motion.a>
                <motion.a
                  href={resumeUrl}
                  download="John_Symaiah_Dagooc_Resume.pdf"
                  onClick={() => toast.success("Resume download started")}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/5 px-6 py-3 font-mono2 text-sm font-bold tracking-wide text-cyan-200 hover:bg-cyan-400/15 transition-all touch-target"
                >
                  <Download className="w-4 h-4" />
                  Get Resume
                </motion.a>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            data-testid="resume-preview-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={closePreview}
            role="dialog"
            aria-modal="true"
            aria-label="Resume preview"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative max-w-5xl w-full max-h-[95vh] glass border border-cyan-400/30 rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(0,240,255,0.2)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(0,240,255,0.1)", border: "1px solid rgba(0,240,255,0.3)" }}>
                    <FileText className="w-4 h-4 text-cyan-300" />
                  </div>
                  <div>
                    <h4 className="font-display text-sm sm:text-base font-bold text-white">John Symaiah M. Dagooc</h4>
                    <p className="font-mono2 text-[10px] text-slate-500">Full-Stack & AI Developer · Resume</p>
                  </div>
                </div>
                <motion.button
                  onClick={closePreview}
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all touch-target"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              </div>

              {/* Preview content */}
              <div className="p-4 sm:p-6 overflow-auto max-h-[calc(95vh-80px)] relative">
                {isLoading ? (
                  <div className="flex items-center justify-center min-h-[40vh]">
                    <motion.div
                      animate={reducedMotion ? {} : { rotate: [0, 360] }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-10 h-10 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full"
                    />
                    <span className="ml-2 font-mono2 text-[10px] sm:text-[11px] text-slate-400">
                      Loading preview...
                    </span>
                  </div>
                ) : loadError ? (
                  <div className="flex flex-col items-center justify-center min-h-[40vh] text-center px-4">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-3">
                      <ExternalLink className="w-6 h-6 text-red-400" />
                    </div>
                    <h5 className="font-display text-sm sm:text-base font-bold text-white mb-1">Unable to load preview</h5>
                    <p className="text-slate-500 text-xs sm:text-sm mb-4">
                      The document could not be embedded. Open it in a new tab instead.
                    </p>
                    <motion.a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/5 px-4 py-2 font-mono2 text-[10px] sm:text-xs text-cyan-300 hover:bg-cyan-400/15 transition-all touch-target"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open in New Tab
                    </motion.a>
                  </div>
                ) : (
                  <iframe
                    src={resumeUrl}
                    className="w-full h-[60vh] sm:h-[70vh] min-h-[400px] border-0 rounded-xl opacity-100 animate-[fadeIn_0.4s_ease-out]"
                    title="Resume PDF preview"
                    sandbox="allow-same-origin allow-scripts allow-popups"
                    onLoad={handleIframeLoad}
                    onError={handleIframeError}
                  />
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-t border-white/5 bg-white/[0.02]">
                <motion.button
                  onClick={closePreview}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2 rounded-lg font-mono2 text-xs sm:text-sm text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-all touch-target"
                >
                  Close
                </motion.button>
                <motion.a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono2 text-xs sm:text-sm text-white bg-cyan-400/20 border border-cyan-400/40 hover:bg-cyan-400/30 transition-all touch-target"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Full Screen
                </motion.a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
