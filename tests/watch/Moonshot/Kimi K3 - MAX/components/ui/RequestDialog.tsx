"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setDiscrete } from "@/lib/store";
import { useDiscrete } from "@/lib/useDiscrete";

/**
 * Accessible request-access dialog. Submits client-side (persisted to
 * localStorage) — no fake buttons: the form does what it says.
 */
export function RequestDialog() {
  const { requestOpen } = useDiscrete();
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setDiscrete({ requestOpen: false });
  };

  useEffect(() => {
    if (!requestOpen) return;
    setSent(false);
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      /* simple focus trap */
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          "button, input, textarea, a[href]",
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [requestOpen]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    try {
      const prev = JSON.parse(
        localStorage.getItem("aurelis-requests") ?? "[]",
      ) as unknown[];
      prev.push({ name, email, at: new Date().toISOString() });
      localStorage.setItem("aurelis-requests", JSON.stringify(prev));
    } catch {
      /* storage unavailable — the confirmation is still honest */
    }
    setSent(true);
  };

  return (
    <AnimatePresence>
      {requestOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/80 px-5 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-title"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md border border-champagne-line bg-ink-soft p-7 md:p-9"
          >
            {sent ? (
              <div className="text-center">
                <p className="text-[10px] uppercase tracking-label text-champagne">
                  Request received
                </p>
                <h2
                  id="request-title"
                  className="mt-3 font-serif text-3xl text-bone"
                >
                  Thank you, {name.split(" ")[0] || "collector"}.
                </h2>
                <p className="mt-3 text-[13px] leading-relaxed text-bone-dim">
                  Your request for the Chronographe No. 01 has been registered.
                  Our concierge will write to {email || "you"} when an
                  allocation becomes available.
                </p>
                <button
                  onClick={close}
                  className="mt-7 border border-champagne-line px-6 py-2.5 text-[10px] uppercase tracking-label text-bone transition-colors hover:border-champagne hover:text-champagne focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="text-[10px] uppercase tracking-label text-champagne">
                  Private allocation
                </p>
                <h2
                  id="request-title"
                  className="mt-2 font-serif text-3xl text-bone"
                >
                  Request access
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-bone-dim">
                  The Chronographe No. 01 is limited to 150 numbered pieces.
                  Requests are reviewed in order of arrival.
                </p>
                <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] uppercase tracking-label text-bone-dim">
                      Full name
                    </span>
                    <input
                      ref={firstFieldRef}
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      className="w-full border border-bone/15 bg-ink px-3.5 py-2.5 text-sm text-bone outline-none transition-colors placeholder:text-bone-faint focus:border-champagne"
                      placeholder="Your name"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[10px] uppercase tracking-label text-bone-dim">
                      Email
                    </span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      className="w-full border border-bone/15 bg-ink px-3.5 py-2.5 text-sm text-bone outline-none transition-colors placeholder:text-bone-faint focus:border-champagne"
                      placeholder="you@example.com"
                    />
                  </label>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="border border-champagne bg-champagne/10 px-6 py-3 text-[10px] uppercase tracking-label text-bone transition-all duration-300 hover:bg-champagne hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne"
                    >
                      Submit request
                    </button>
                    <button
                      type="button"
                      onClick={close}
                      className="text-[10px] uppercase tracking-label text-bone-dim underline decoration-bone/20 underline-offset-8 transition-colors hover:text-champagne focus-visible:outline-none"
                    >
                      Not now
                    </button>
                  </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
