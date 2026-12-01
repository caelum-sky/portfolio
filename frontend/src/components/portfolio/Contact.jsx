import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Github, Linkedin, Mail, Facebook, Send, Copy, Loader2, AlertCircle, Sparkles, CheckCircle2, Shield, Lock, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionHead } from "./Section";
import { useReducedMotion } from "./ScrollTrigger";
import { SOCIALS } from "../../data/portfolio";
import { validateContact, isValid, LIMITS } from "../../lib/contactValidation";

const API = (import.meta.env.VITE_BACKEND_URL || "") + "/api";
const SOC_ICONS = { github: Github, linkedin: Linkedin, mail: Mail, facebook: Facebook };

/** Abort a hanging request (e.g. backend cold-start) after this many ms. */
const REQUEST_TIMEOUT_MS = 15000;

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <motion.p
      id={id}
      role="alert"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="mt-1.5 flex items-center gap-1.5 font-mono2 text-[10px] sm:text-[11px] text-red-400"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      {children}
    </motion.p>
  );
}

function FieldSuccess({ children }) {
  if (!children) return null;
  return (
    <motion.p
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-1.5 flex items-center gap-1.5 font-mono2 text-[10px] sm:text-[11px] text-emerald-400"
    >
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      {children}
    </motion.p>
  );
}

export default function Contact() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const abortRef = useRef(null);

  // Cancel any in-flight request if the component unmounts mid-send
  useEffect(() => () => abortRef.current?.abort(), []);

  const set = (k) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    // Clear the field's error as the user fixes it
    setErrors((prev) => (prev[k] ? { ...prev, [k]: undefined } : prev));
  };

  const handleFocus = (field) => setFocusedField(field);
  const handleBlur = () => setFocusedField(null);

  const getFieldStatus = (field) => {
    if (errors[field]) return "error";
    if (form[field] && form[field].trim().length > 0) return "success";
    return "neutral";
  };

  const submit = async (e) => {
    e.preventDefault();
    // Honeypot check: if website field is filled, assume spam
    if (form.website.trim() !== "") {
      // Silently fail to frustrate bots
      toast.success("Transmission received — I'll get back to you soon.");
      setForm({ name: "", email: "", message: "", website: "" });
      return;
    }

    const validation = validateContact(form);
    setErrors(validation);
    if (!isValid(validation)) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    setSending(true);
    try {
      const res = await fetch(`${API}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        if (res.status === 429) {
          toast.error("Slow down — too many messages. Try again in a minute.");
        } else if (res.status === 422) {
          toast.error("The server rejected that input — please check the fields.");
        } else {
          toast.error("Transmission failed — try emailing me directly instead.");
        }
        return;
      }
      toast.success("Transmission received — I'll get back to you soon.");
      setForm({ name: "", email: "", message: "", website: "" });
      setErrors({});
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      if (err?.name === "AbortError") {
        toast.error("Server is waking up (cold start) — please try again in a few seconds.");
      } else {
        toast.error("Transmission failed — try emailing me directly instead.");
      }
    } finally {
      clearTimeout(timeout);
      setSending(false);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("johndagooc2@gmail.com");
      toast.success("Email copied to clipboard");
    } catch {
      toast.error("Couldn't copy — it's johndagooc2@gmail.com");
    }
  };

  const inputCls = (hasError, isFocused, status) =>
    `w-full rounded-lg border bg-white/[0.04] px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-200 placeholder:text-slate-600 outline-none transition-all ${
      hasError
        ? "border-red-400/60 focus:border-red-400 focus:shadow-[0_0_18px_rgba(248,113,113,0.15)]"
        : isFocused
        ? "border-cyan-400/80 focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(0,240,255,0.2)] bg-white/[0.06]"
        : status === "success"
        ? "border-emerald-400/40 focus:border-emerald-400 focus:shadow-[0_0_18px_rgba(16,185,129,0.15)] bg-emerald-400/5"
        : "border-white/10 focus:border-cyan-400/60 focus:shadow-[0_0_18px_rgba(0,240,255,0.15)]"
    }`;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative py-20 sm:py-28 overflow-hidden"
      data-testid="contact-section"
    >
      {/* Ambient glows */}
      <motion.div
        className="absolute left-0 bottom-0 w-96 h-96 rounded-full bg-purple-500/6 blur-[130px] pointer-events-none"
      />
      <motion.div
        className="absolute right-0 top-1/4 w-72 h-72 rounded-full bg-cyan-500/4 blur-[120px] pointer-events-none"
      />

      {/* Floating particles in background */}
      <motion.div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        animate={reducedMotion ? {} : { opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {[...Array(6)].map((_, idx) => (
          <motion.div
            key={idx}
            className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
            style={{
              left: `${10 + idx * 15}%`,
              top: `${15 + idx * 12}%`,
              background: idx % 2 === 0 ? "rgba(0,240,255,0.5)" : "rgba(168,85,247,0.5)",
            }}
            animate={reducedMotion ? {} : { scale: [0.3, 1, 0.3], opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: 2.5 + idx * 0.4, repeat: Infinity, delay: idx * 0.3, ease: "easeInOut" }}
          />
        ))}
      </motion.div>

      <div className="max-w-6xl mx-auto px-4 sm:px-5">
        <SectionHead
          index="08"
          eyebrow="Let's Talk"
          title="Get In Touch"
          sub="Have a project in mind? I just graduated and I'm ready — let's build something."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
          {/* Socials */}
          <div style={{ opacity: 1, transform: "translateY(0)" }}>
            <motion.div
              className="space-y-2.5 sm:space-y-3"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", staggerChildren: 0.08 }}
            >
              {SOCIALS.map((s, i) => {
                const Icon = SOC_ICONS[s.icon];
                return (
                  <motion.a
                    key={s.label}
                    data-testid={`social-link-${s.label.toLowerCase()}`}
                    href={s.href}
                    target={s.href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ x: 8, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="flex items-center gap-3 sm:gap-4 glass border border-cyan-500/15 rounded-xl px-4 sm:px-5 py-3 sm:py-4 hover:border-cyan-400/45 hover:shadow-[0_0_25px_rgba(0,240,255,0.1)] transition-all group active:scale-[0.98] touch-target"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-cyan-400/30 bg-cyan-400/10 flex items-center justify-center shrink-0 group-hover:shadow-[0_0_12px_rgba(0,240,255,0.3)] transition-shadow relative"
                    >
                      <Icon className="w-4 h-4 text-cyan-300 relative z-10" />
                      <motion.div
                        className="absolute inset-0 rounded-lg pointer-events-none"
                        animate={reducedMotion ? {} : { scale: [1, 1.4], opacity: [0.4, 0] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                        style={{ border: "1px solid rgba(0,240,255,0.5)" }}
                      />
                    </motion.div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-cyan-200 transition-colors">
                        {s.label}
                      </div>
                      <div className="font-mono2 text-[10px] sm:text-[11px] text-slate-500 truncate">
                        {s.sub}
                      </div>
                    </div>
                  </motion.a>
                );
              })}
              <motion.button
                data-testid="copy-email-button"
                onClick={copyEmail}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="inline-flex items-center gap-2 mt-1 sm:mt-2 rounded-full border border-purple-400/40 bg-purple-400/10 px-4 sm:px-5 py-2 sm:py-2.5 font-mono2 text-[10px] sm:text-xs text-purple-200 hover:bg-purple-400/20 transition-colors active:scale-95 touch-target relative overflow-hidden"
              >
                <motion.span
                  whileHover={{ rotate: 180 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                >
                  <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </motion.span>
                Copy email address
                <motion.div
                  className="absolute inset-0 rounded-full pointer-events-none"
                  animate={reducedMotion ? {} : { scale: [1, 1.3], opacity: [0.3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                  style={{ border: "1px solid rgba(168,85,247,0.5)" }}
                />
              </motion.button>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-8 lg:mt-10 flex flex-wrap gap-2 sm:gap-3"
            >
              {[
                { icon: Shield, label: "Privacy first", desc: "No tracking" },
                { icon: Lock, label: "Encrypted", desc: "HTTPS only" },
                { icon: MessageSquare, label: "Direct reply", desc: "Within 24h" },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.08, duration: 0.3 }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 hover:border-cyan-400/30 hover:bg-white/5 transition-all touch-target"
                >
                  <item.icon className="w-3.5 h-3.5 text-slate-400" />
                  <div className="text-left">
                    <div className="font-mono2 text-[9px] sm:text-[10px] text-slate-200">{item.label}</div>
                    <div className="font-mono2 text-[8px] text-slate-500">{item.desc}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Form */}
          <div style={{ opacity: 1, transform: "translateY(0)" }}>
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  noValidate
                  className="glass border border-cyan-500/20 rounded-2xl p-5 sm:p-8 space-y-4 sm:space-y-5 relative overflow-hidden"
                  data-testid="contact-form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  {/* Animated border gradient */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    animate={{
                      opacity: [0, 0.3, 0],
                      borderColor: ["rgba(0,240,255,0.4)", "rgba(168,85,247,0.4)", "rgba(0,240,255,0.4)"],
                    }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    style={{ borderWidth: "1px", borderStyle: "solid" }}
                  />

                  {/* Floating particles on hover */}
                  <motion.div
                    className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    {[...Array(4)].map((_, idx) => (
                      <motion.div
                        key={idx}
                        className="absolute w-1 h-1 rounded-full pointer-events-none"
                        style={{
                          background: idx % 2 === 0 ? "rgba(0,240,255,0.6)" : "rgba(168,85,247,0.6)",
                          left: `${10 + idx * 22}%`,
                          top: `${15 + idx * 20}%`,
                        }}
                        animate={reducedMotion ? {} : { scale: [0.4, 1, 0.4], opacity: [0.2, 0.8, 0.2] }}
                        transition={{ duration: 2.5 + idx * 0.5, repeat: Infinity, delay: idx * 0.3, ease: "easeInOut" }}
                      />
                    ))}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                    className="font-mono2 text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.25em] uppercase text-slate-500 flex items-center gap-2 relative z-10"
                  >
                    <motion.span
                      animate={reducedMotion ? {} : { scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      className="w-2 h-2 rounded-full bg-cyan-400 shrink-0"
                    />
                    Encrypted transmission channel
                  </motion.div>

                  {/* Name Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="relative z-10"
                  >
                    <label
                      htmlFor="contact-name"
                      className={`font-mono2 text-[10px] sm:text-xs text-slate-400 block mb-1 sm:mb-1.5 transition-colors ${
                        focusedField === "name" ? "text-cyan-300" : ""
                      }`}
                    >
                      Name
                    </label>
                    <motion.div
                      whileHover={{ scaleX: [1, 1.01, 1] }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="relative"
                    >
                      <input
                        id="contact-name"
                        data-testid="contact-name-input"
                        required
                        maxLength={LIMITS.name.max}
                        value={form.name}
                        onChange={set("name")}
                        onFocus={() => handleFocus("name")}
                        onBlur={handleBlur}
                        placeholder="Your Name"
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? "contact-name-error" : undefined}
                        className={inputCls(errors.name, focusedField === "name", getFieldStatus("name"))}
                      />
                      <motion.div
                        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        animate={reducedMotion ? {} : { rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        style={{ opacity: focusedField === "name" ? 0.3 : 0 }}
                      >
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </motion.div>
                    </motion.div>
                    <FieldError id="contact-name-error">{errors.name}</FieldError>
                    <AnimatePresence>
                      {getFieldStatus("name") === "success" && (
                        <FieldSuccess id="contact-name-success">Looks good</FieldSuccess>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Email Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                    className="relative z-10"
                  >
                    <label
                      htmlFor="contact-email"
                      className={`font-mono2 text-[10px] sm:text-xs text-slate-400 block mb-1 sm:mb-1.5 transition-colors ${
                        focusedField === "email" ? "text-cyan-300" : ""
                      }`}
                    >
                      Email
                    </label>
                    <motion.div
                      whileHover={{ scaleX: [1, 1.01, 1] }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="relative"
                    >
                      <input
                        id="contact-email"
                        data-testid="contact-email-input"
                        type="email"
                        required
                        maxLength={LIMITS.email.max}
                        value={form.email}
                        onChange={set("email")}
                        onFocus={() => handleFocus("email")}
                        onBlur={handleBlur}
                        placeholder="you@example.com"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "contact-email-error" : undefined}
                        className={inputCls(errors.email, focusedField === "email", getFieldStatus("email"))}
                      />
                      <motion.div
                        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        animate={reducedMotion ? {} : { rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        style={{ opacity: focusedField === "email" ? 0.3 : 0 }}
                      >
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </motion.div>
                    </motion.div>
                    <FieldError id="contact-email-error">{errors.email}</FieldError>
                    <AnimatePresence>
                      {getFieldStatus("email") === "success" && (
                        <FieldSuccess id="contact-email-success">Valid email</FieldSuccess>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Message Field */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.4 }}
                    className="relative z-10"
                  >
                    <label
                      htmlFor="contact-message"
                      className={`font-mono2 text-[10px] sm:text-xs text-slate-400 block mb-1 sm:mb-1.5 transition-colors ${
                        focusedField === "message" ? "text-cyan-300" : ""
                      }`}
                    >
                      Message
                    </label>
                    <motion.div
                      whileHover={{ scaleX: [1, 1.01, 1] }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="relative"
                    >
                      <textarea
                        id="contact-message"
                        data-testid="contact-message-input"
                        required
                        rows={4}
                        maxLength={LIMITS.message.max}
                        value={form.message}
                        onChange={set("message")}
                        onFocus={() => handleFocus("message")}
                        onBlur={handleBlur}
                        placeholder="Tell me about your project..."
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? "contact-message-error" : undefined}
                        className={`${inputCls(errors.message, focusedField === "message", getFieldStatus("message"))} resize-none`}
                      />
                      <motion.div
                        className="absolute right-3 top-3 pointer-events-none"
                        animate={reducedMotion ? {} : { rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        style={{ opacity: focusedField === "message" ? 0.3 : 0 }}
                      >
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                      </motion.div>
                    </motion.div>
                    <div className="flex items-start justify-between gap-2">
                      <FieldError id="contact-message-error">{errors.message}</FieldError>
                      <motion.span
                        className="ml-auto font-mono2 text-[9px] sm:text-[10px] text-slate-600 tabular-nums shrink-0"
                        animate={focusedField === "message" ? { color: ["#94a3b8", "#00f0ff", "#94a3b8"] } : {} }
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      >
                        {form.message.length}/{LIMITS.message.max}
                      </motion.span>
                    </div>
                    <AnimatePresence>
                      {getFieldStatus("message") === "success" && (
                        <FieldSuccess id="contact-message-success">Ready to send</FieldSuccess>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {/* Honeypot field */}
                  <div className="absolute left-[-9999px]" aria-hidden="true">
                    <label htmlFor="contact-website" className="sr-only">
                      Website
                    </label>
                    <input
                      id="contact-website"
                      type="text"
                      name="website"
                      value={form.website}
                      onChange={set("website")}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {/* Submit Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.4 }}
                    className="relative z-10"
                  >
                    <motion.button
                      data-testid="contact-send-button"
                      type="submit"
                      disabled={sending}
                      whileHover={{ scale: 1.02, boxShadow: "0 0 50px rgba(0,240,255,0.6)" }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="w-full inline-flex items-center justify-center gap-2 sm:gap-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 px-7 py-3 sm:py-3.5 font-mono2 text-xs sm:text-sm font-bold tracking-wide text-[#030509] shadow-[0_0_30px_rgba(0,240,255,0.3)] hover:shadow-[0_0_45px_rgba(0,240,255,0.5)] transition-shadow disabled:opacity-60 active:scale-[0.98] touch-target relative overflow-hidden"
                    >
                      {sending ? <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" /> : <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                      {sending ? "Transmitting..." : "Send Message"}
                      <motion.div
                        className="absolute inset-0 rounded-full pointer-events-none"
                        animate={reducedMotion ? {} : { scale: [1, 1.4], opacity: [0.4, 0] }}
                        transition={{ duration: 2, repeat: Infinity, delay: 0.5, ease: "easeOut" }}
                        style={{ border: "1px solid rgba(0,240,255,0.6)" }}
                      />
                    </motion.button>
                  </motion.div>
                </motion.form>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="glass border border-emerald-400/30 rounded-2xl p-5 sm:p-8 text-center relative overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.1), rgba(0,240,255,0.05))" }}
                  />
                  <div className="relative z-10">
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                      className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-400/20 border border-emerald-400/40 mb-4"
                    >
                      <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-400" />
                    </motion.div>
                    <motion.h3
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.4 }}
                      className="font-display text-xl sm:text-2xl font-bold text-white mb-2"
                    >
                      Transmission Complete
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.25, duration: 0.4 }}
                      className="text-slate-400 text-sm sm:text-base mb-6 max-w-md mx-auto"
                    >
                      Your message has been received and encrypted. I'll get back to you within 24 hours.
                    </motion.p>
                    <motion.button
                      onClick={() => setSubmitted(false)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-5 py-2.5 font-mono2 text-sm font-bold tracking-wide text-cyan-200 hover:bg-cyan-400/20 transition-all touch-target"
                    >
                      <Send className="w-4 h-4" />
                      Send Another
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}