import {
  Star,
  TrendingUp,
  Award,
  Network,
  Server,
  ShieldCheck,
  Lock,
  CalendarCheck,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  BadgeCheck,
  Clock,
  Globe,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHead } from "./Section";
import { ACHIEVEMENTS, CERTIFICATIONS } from "../../data/portfolio";
import { useReducedMotion } from "./ScrollTrigger";

const ACH_ICONS = { star: Star, chart: TrendingUp, award: Award, network: Network };
const CERT_ICONS = { network: Network, server: Server, shield: ShieldCheck, lock: Lock };

export function Achievements() {
  return (
    <section id="achievements" className="relative py-20 sm:py-28 overflow-hidden" data-testid="achievements-section">
      {/* Ambient glow */}
      <motion.div
        className="absolute left-0 top-1/4 w-80 h-80 rounded-full bg-yellow-400/5 blur-[120px] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <SectionHead
          index="05"
          eyebrow="Recognition"
          title="Achievements"
          sub="Milestones earned alongside the coursework and the shipped projects."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5" style={{ opacity: 1, transform: "translateY(0)" }}>
          {ACHIEVEMENTS.map((a, i) => {
            const Icon = ACH_ICONS[a.icon];
            return (
              <motion.div
                key={a.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07, duration: 0.4 }}
                data-testid={`achievement-card-${i}`}
                whileHover={{ borderColor: "rgba(250,204,21,0.5)", y: -3 }}
                whileTap={{ scale: 0.98 }}
                whileFocus={{ borderColor: "rgba(250,204,21,0.5)", y: -3 }}
                className="flex items-start gap-3 sm:gap-4 glass border border-yellow-400/20 rounded-2xl p-4 sm:p-6 hover:shadow-[0_0_30px_rgba(255,215,0,0.08)] focus-visible:shadow-[0_0_30px_rgba(255,215,0,0.08)] transition-shadow"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl border border-yellow-400/40 bg-yellow-400/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-display text-sm sm:text-base font-bold text-white mb-1 leading-snug">
                    {a.title}
                  </h4>
                  <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">{a.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Certifications() {
  const reducedMotion = useReducedMotion();
  const [previewOpen, setPreviewOpen] = useState(null);
  const [previewType, setPreviewType] = useState(null); // 'certificate' | 'credential'

  const closePreview = () => {
    setPreviewOpen(null);
    setPreviewType(null);
  };

  return (
    <section id="certifications" className="relative py-20 sm:py-28 overflow-hidden" data-testid="certifications-section">
      {/* Ambient */}
      <motion.div
        className="absolute right-0 top-1/4 w-80 h-80 rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <SectionHead
          index="06"
          eyebrow="Credentials"
          title="Certifications"
          sub="Cisco Networking Academy certifications completed as part of the CCNAv7 curriculum."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {CERTIFICATIONS.map((c, i) => {
            const Icon = CERT_ICONS[c.icon];
            const certColor = c.pending ? "slate" : "cyan";
            const certGlow = c.pending ? "rgba(148,163,184,0.3)" : "rgba(0,240,255,0.35)";
            return (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                data-testid={`certification-card-${i}`}
                whileHover={{ borderColor: certGlow, y: -3 }}
                whileTap={{ scale: 0.98 }}
                whileFocus={{ borderColor: certGlow, y: -3 }}
                className="h-full glass border rounded-2xl p-4 sm:p-6 flex flex-col transition-shadow relative overflow-hidden"
                style={{
                  borderColor: c.pending ? "rgba(148,163,184,0.2)" : "rgba(0,240,255,0.15)",
                  boxShadow: c.pending ? "inset 0 1px 0 rgba(255,255,255,0.02)" : "inset 0 1px 0 rgba(255,255,255,0.05)",
                }}
              >
                {/* Gradient header accent */}
                <div className="absolute top-0 left-0 right-0 h-1" style={{
                  background: c.pending
    ? "linear-gradient(to right, rgba(148,163,184,0.3), transparent)"
    : "linear-gradient(to right, rgba(0,240,255,0.5), rgba(168,85,247,0.3), rgba(0,240,255,0.5))"
                }} />

                {/* Animated border on hover */}
                <motion.div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  animate={reducedMotion ? {} : { opacity: [0, 0.3, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  style={{ border: `1px solid ${certGlow}`, borderWidth: "1px" }}
                />

                {/* Floating particles on hover */}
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
                        background: certGlow.replace("0.3", "0.6"),
                        left: `${15 + idx * 30}%`,
                        top: `${20 + idx * 25}%`,
                      }}
                      animate={reducedMotion ? {} : { scale: [0.5, 1, 0.5], opacity: [0.3, 0.8, 0.3] }}
                      transition={{ duration: 2 + idx * 0.5, repeat: Infinity, delay: idx * 0.3, ease: "easeInOut" }}
                    />
                  ))}
                </motion.div>

                <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4 relative z-10">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-xl border flex items-center justify-center relative"
                    style={{
                      borderColor: c.pending ? "rgba(148,163,184,0.4)" : "rgba(0,240,255,0.3)",
                      backgroundColor: c.pending ? "rgba(148,163,184,0.1)" : "rgba(0,240,255,0.1)",
                    }}
                  >
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${c.pending ? "text-slate-400" : "text-cyan-300"}`} />
                    {/* Ring animation */}
                    <motion.div
                      className="absolute inset-0 rounded-xl pointer-events-none"
                      animate={reducedMotion ? {} : { scale: [1, 1.4], opacity: [0.4, 0] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                      style={{ border: `1px solid ${certGlow.replace("0.35", "0.6")}` }}
                    />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug">
                      {c.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 sm:mt-1.5 flex-wrap">
                      <motion.span
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1, duration: 0.3 }}
                        className="inline-flex items-center gap-1 font-mono2 text-[10px] sm:text-[11px] text-slate-400"
                      >
                        <Globe className="w-2.5 h-2.5" />
                        {c.issuer}
                      </motion.span>
                      {c.date && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15, duration: 0.3 }}
                          className="inline-flex items-center gap-1 font-mono2 text-[10px] sm:text-[11px] text-slate-500"
                        >
                          <Clock className="w-2.5 h-2.5" />
                          {c.date}
                        </motion.span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2 flex-1 relative z-10">
                  {c.meta.map((m, mi) => (
                    <motion.div
                      key={m}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + mi * 0.05, duration: 0.3 }}
                      className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-400"
                    >
                      {mi === 0 && !c.pending ? (
                        <CalendarCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 shrink-0" />
                      ) : mi === c.meta.length - 1 ? (
                        <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 shrink-0" />
                      ) : (
                        <BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 shrink-0" />
                      )}
                      <span className="leading-snug">{m}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-white/5 relative z-10">
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25, type: "spring", stiffness: 300, damping: 15 }}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono2 text-[9px] sm:text-[10px] tracking-widest uppercase ${
                      c.pending
                        ? "border-slate-500/40 text-slate-400"
                        : "border-cyan-400/50 text-cyan-300 bg-cyan-400/10 shadow-[0_0_15px_rgba(0,240,255,0.15)]"
                    }`}
                    whileHover={{ scale: 1.02 }}
                  >
                    {c.pending && (
                      <motion.span
                        animate={reducedMotion ? {} : { rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="inline-block mr-1"
                      >
                        <Clock className="w-3 h-3" />
                      </motion.span>
                    )}
                    {c.badge}
                  </motion.span>

                  <div className="flex items-center gap-2">
                    {/* Credential verify link - NEW */}
                    {c.credential && (
                      <motion.a
                        key="credential"
                        data-testid={`cert-credential-${i}`}
                        href={c.credential}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center gap-1.5 font-mono2 text-[10px] sm:text-xs text-slate-300 hover:text-cyan-300 transition-colors touch-target group"
                      >
                        <BadgeCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:scale-110 transition-transform" />
                        <span className="hidden sm:inline">Verify</span>
                        <span className="sm:hidden">Verify</span>
                      </motion.a>
                    )}

                    {/* Preview certificate - NEW */}
                    {c.preview && (
                      <motion.button
                        key="preview"
                        data-testid={`cert-preview-${i}`}
                        onClick={() => { setPreviewOpen(c.preview); setPreviewType('certificate'); }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center gap-1.5 font-mono2 text-[10px] sm:text-xs text-slate-300 hover:text-cyan-300 transition-colors touch-target group"
                      >
                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:scale-110 transition-transform" />
                        <span className="hidden sm:inline">Preview</span>
                        <span className="sm:hidden">Preview</span>
                      </motion.button>
                    )}

                    {/* Download link */}
                    {c.download && (
                      <motion.a
                        key="download"
                        data-testid={`cert-download-${i}`}
                        href={c.download}
                        download={c.downloadName}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center gap-1.5 font-mono2 text-[10px] sm:text-xs text-slate-300 hover:text-cyan-300 transition-colors touch-target group"
                      >
                        <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:scale-110 transition-transform" />
                        <span className="hidden sm:inline">Certificate</span>
                        <span className="sm:hidden">Cert</span>
                      </motion.a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Pending badges notice - NEW */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-8 lg:mt-12 p-4 sm:p-6 glass border border-slate-500/20 rounded-2xl"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl border border-slate-500/30 bg-slate-500/10 flex items-center justify-center">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
            </div>
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-white mb-1">In Progress</h4>
              <p className="text-slate-400 text-xs sm:text-sm">
                Currently pursuing advanced certifications in cloud architecture and security. Check back soon for updates.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Preview Modal - NEW */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            data-testid="cert-preview-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={closePreview}
            role="dialog"
            aria-modal="true"
            aria-label="Certificate preview"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative max-w-4xl w-full max-h-[90vh] glass border border-cyan-400/30 rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(0,240,255,0.2)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/5">
                <h4 className="font-display text-sm sm:text-base font-bold text-white">Certificate Preview</h4>
                <motion.button
                  onClick={closePreview}
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-all touch-target"
                >
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              </div>

              {/* Preview content */}
              <div className="p-4 sm:p-6 overflow-auto max-h-[calc(90vh-80px)]">
                <div className="aspect-[4/3] bg-[#05080D] rounded-xl flex items-center justify-center relative overflow-hidden">
                  {previewType === 'credential' ? (
                    <div className="text-center p-8">
                      <Globe className="w-16 h-16 mx-auto text-cyan-400/50 mb-4" />
                      <p className="text-slate-400 text-sm sm:text-base">Credential verification page</p>
                      <p className="text-slate-500 text-xs sm:text-sm mt-1">External verification link would open here</p>
                    </div>
                  ) : (
                    <div className="text-center p-8">
                      <FileText className="w-16 h-16 mx-auto text-cyan-400/50 mb-4" />
                      <p className="text-slate-400 text-sm sm:text-base">Certificate preview</p>
                      <p className="text-slate-500 text-xs sm:text-sm mt-1">PDF embed or image preview would display here</p>
                    </div>
                  )}
                  {/* Placeholder for actual PDF embed or image */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    {previewType === 'certificate' && (
                      <iframe
                        src={previewOpen}
                        className="w-full h-full border-0"
                        title="Certificate preview"
                        sandbox="allow-same-origin allow-scripts allow-popups"
                      />
                    )}
                    {previewType === 'credential' && (
                      <iframe
                        src={previewOpen}
                        className="w-full h-full border-0"
                        title="Credential verification"
                        sandbox="allow-same-origin allow-scripts allow-popups"
                      />
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-4">
                  <motion.button
                    onClick={closePreview}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-2.5 px-4 rounded-lg font-mono2 text-xs sm:text-sm text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-all touch-target"
                  >
                    Close
                  </motion.button>
                  <motion.a
                    href={previewOpen}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-2.5 px-4 rounded-lg font-mono2 text-xs sm:text-sm text-white bg-cyan-400/20 border border-cyan-400/40 hover:bg-cyan-400/30 transition-all touch-target text-center"
                  >
                    Open Full Screen
                    <ExternalLink className="w-3 h-3 inline-block ml-1" />
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
