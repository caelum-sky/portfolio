import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Terminal } from "lucide-react";
import { AMA, AMA_FALLBACK } from "../../data/portfolio";
import { useReducedMotion } from "./ScrollTrigger";

const EASE = [0.22, 1, 0.36, 1];

// Memoized transition configs for consistent performance
const REDUCED_TRANSITION = { duration: 0.01 };
const MODAL_OVERLAY_TRANSITION = { duration: 0.2 };
const MODAL_CONTENT_TRANSITION = { duration: 0.4, ease: EASE };
const CLOSE_BUTTON_TRANSITION = { duration: 0.2 };
const CHIP_TRANSITION = { duration: 0.2 };
const INPUT_ROW_TRANSITION = { duration: 0.2 };

export const findAnswer = (text) => {
  const t = text.toLowerCase();
  const hit = AMA.find((item) => item.keywords.some((k) => t.includes(k)));
  return hit ? hit.a : AMA_FALLBACK;
};

export default function AskMeModal({ open, onClose }) {
  const reducedMotion = useReducedMotion();
  const [log, setLog] = useState([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  // Memoize animation props to prevent re-renders
  const overlayAnimationProps = useMemo(() => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: reducedMotion ? REDUCED_TRANSITION : MODAL_OVERLAY_TRANSITION,
  }), [reducedMotion]);

  const contentAnimationProps = useMemo(() => ({
    initial: { opacity: 0, y: 60, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 40, scale: 0.97 },
    transition: reducedMotion ? REDUCED_TRANSITION : MODAL_CONTENT_TRANSITION,
  }), [reducedMotion]);

  const closeButtonAnimationProps = useMemo(() => ({
    whileHover: { scale: 1.1, rotate: 90 },
    whileTap: { scale: 0.9 },
    transition: reducedMotion ? REDUCED_TRANSITION : CLOSE_BUTTON_TRANSITION,
  }), [reducedMotion]);

  const chipAnimationProps = useMemo(() => ({
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: reducedMotion ? REDUCED_TRANSITION : CHIP_TRANSITION,
  }), [reducedMotion]);

  const sendButtonAnimationProps = useMemo(() => ({
    whileHover: { scale: 1.05 },
    whileTap: { scale: 0.95 },
    transition: reducedMotion ? REDUCED_TRANSITION : CHIP_TRANSITION,
  }), [reducedMotion]);

  useEffect(() => {
    if (open) {
      setLog([
        {
          q: "whoami",
          a: "John Symaiah M. Dagooc — BSIT graduate of Bukidnon State University, full-stack & AI developer based in the Philippines.",
        },
      ]);
      setInput("");
      // Focus input on desktop
      setTimeout(() => inputRef.current?.focus(), 300);
    }
    return () => clearInterval(timerRef.current);
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [log]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Always clear the typing interval on unmount so it never leaks
  useEffect(() => () => clearInterval(timerRef.current), []);

  const ask = (question, answer) => {
    if (typing) return;
    setTyping(true);
    setLog((l) => [...l, { q: question, a: "" }]);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 3;
      const slice = answer.slice(0, i);
      setLog((l) => {
        const copy = [...l];
        copy[copy.length - 1] = { q: question, a: slice };
        return copy;
      });
      if (i >= answer.length) {
        clearInterval(timerRef.current);
        setTyping(false);
      }
    }, 14);
  };

  const submitCustom = (e) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || typing) return;
    setInput("");
    ask(q, findAnswer(q));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-testid="ama-overlay"
          {...overlayAnimationProps}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#030509]/85 backdrop-blur-md px-0 sm:px-4"
          onClick={onClose}
          style={{ willChange: "opacity" }}
        >
          <motion.div
            {...contentAnimationProps}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl glass border border-cyan-500/25 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(0,114,255,0.2)]"
            role="dialog"
            aria-modal="true"
            aria-label="Ask me anything"
            style={{ willChange: "transform, opacity" }}
          >
            {/* Title bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.03]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                <span className="ml-2 font-mono2 text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Terminal className="w-3 h-3 text-cyan-400" />
                  ask-me-anything.sh
                </span>
              </div>
              <motion.button
                data-testid="ama-close-button"
                onClick={onClose}
                aria-label="Close"
                {...closeButtonAnimationProps}
                className="w-7 h-7 flex items-center justify-center rounded-full border border-white/10 text-slate-500 hover:text-cyan-300 hover:border-cyan-400/40 transition-all active:scale-90 touch-target"
                style={{ willChange: "transform" }}
              >
                <X className="w-3.5 h-3.5" />
              </motion.button>
            </div>

            {/* Log */}
            <div
              ref={logRef}
              className="h-56 sm:h-72 overflow-y-auto p-4 sm:p-5 space-y-4 font-mono2 text-[12px] sm:text-[13px] overscroll-contain"
            >
              {log.map((entry, i) => (
                <div key={`${entry.q}-${i}`}>
                  <div className="text-slate-300">
                    <span className="text-cyan-400">❯</span> {entry.q}
                  </div>
                  <div className="text-slate-400 leading-relaxed mt-1 pl-3 sm:pl-4 border-l border-cyan-500/20">
                    {entry.a}
                    {typing && i === log.length - 1 && (
                      <span className="inline-block w-1.5 h-3.5 bg-cyan-300 align-middle ml-0.5 t-cursor" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick question chips — scrollable horizontally on mobile */}
            <div className="px-4 pb-3 sm:pb-2 overflow-x-auto overscroll-contain" aria-label="Suggested questions">
              <div className="flex w-max min-w-full gap-2 sm:w-full sm:flex-wrap">
                {AMA.slice(0, 5).map((item) => (
                  <motion.button
                    key={item.id}
                    data-testid={`ama-question-${item.id}`}
                    disabled={typing}
                    onClick={() => ask(item.q, item.a)}
                    {...chipAnimationProps}
                    className="shrink-0 rounded-full border border-cyan-400/30 bg-cyan-400/5 px-3 py-1.5 font-mono2 text-[10px] sm:text-[11px] text-cyan-200 hover:bg-cyan-400/15 transition-colors disabled:opacity-40 whitespace-nowrap active:scale-95 touch-target"
                    style={{ willChange: "transform" }}
                  >
                    {item.q}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Input row */}
            <form
              onSubmit={submitCustom}
              className="flex items-center gap-2 border-t border-white/5 px-4 py-3"
            >
              <span className="font-mono2 text-cyan-400 text-sm shrink-0">❯</span>
              <input
                ref={inputRef}
                data-testid="ama-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="type a question…"
                className="flex-1 bg-transparent font-mono2 text-xs sm:text-sm text-slate-200 placeholder:text-slate-600 outline-none min-w-0"
              />
              <motion.button
                data-testid="ama-send-button"
                type="submit"
                disabled={typing}
                aria-label="Send question"
                {...sendButtonAnimationProps}
                className="w-8 h-8 flex items-center justify-center rounded-full border border-cyan-400/30 text-cyan-300 hover:text-cyan-100 hover:bg-cyan-400/10 transition-all disabled:opacity-40 shrink-0 active:scale-90 touch-target"
                style={{ willChange: "transform" }}
              >
                <Send className="w-3.5 h-3.5" />
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
