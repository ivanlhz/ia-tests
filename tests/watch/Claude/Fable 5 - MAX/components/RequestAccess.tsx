"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eyebrow, PrimaryButton, GhostButton } from "./ui";

/**
 * Private-access request dialog. Opened from anywhere via the
 * `aurelis:request-access` window event. Submission composes a mail to the
 * concierge desk in the visitor's own mail client — a real action with no
 * backend dependency.
 */
export function RequestAccess() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = () => {
      lastFocused.current = document.activeElement as HTMLElement;
      setSent(false);
      setOpen(true);
    };
    window.addEventListener("aurelis:request-access", onOpen);
    return () => window.removeEventListener("aurelis:request-access", onOpen);
  }, []);

  useEffect(() => {
    if (!open) {
      lastFocused.current?.focus?.();
      return;
    }
    const t = setTimeout(() => firstField.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent("Private access — Chronographe No. 01");
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message") || "I would like to request private access to the Chronographe No. 01."}`,
    );
    window.location.href = `mailto:concierge@aurelis.watch?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(8,7,6,0.8)] p-5 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-title"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md border border-[rgba(200,166,106,0.22)] bg-[#11100E] p-8 md:p-10"
          >
            <Eyebrow>Private access</Eyebrow>
            <h2 id="request-title" className="mt-3 font-serif text-3xl font-light text-[#F4F0E8]">
              {sent ? "Request prepared." : "Chronographe No. 01"}
            </h2>

            {sent ? (
              <>
                <p className="mt-4 text-sm leading-relaxed text-[rgba(244,240,232,0.62)]">
                  Your message has been handed to your mail client. Our concierge desk
                  responds to every request personally, within two working days.
                </p>
                <div className="mt-8">
                  <GhostButton onClick={() => setOpen(false)}>Close</GhostButton>
                </div>
              </>
            ) : (
              <>
                <p className="mt-4 text-sm leading-relaxed text-[rgba(244,240,232,0.62)]">
                  Each of the 150 pieces is allocated through a private conversation.
                  Leave your details and our concierge desk will contact you.
                </p>
                <form onSubmit={submit} className="mt-8 flex flex-col gap-5">
                  <label className="flex flex-col gap-2 text-[10px] uppercase tracking-[0.3em] text-[rgba(244,240,232,0.62)]">
                    Name
                    <input
                      ref={firstField}
                      name="name"
                      required
                      autoComplete="name"
                      className="border-b border-[rgba(200,166,106,0.22)] bg-transparent py-2 text-sm normal-case tracking-normal text-[#F4F0E8] outline-none transition-colors focus:border-[#C8A66A]"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-[10px] uppercase tracking-[0.3em] text-[rgba(244,240,232,0.62)]">
                    Email
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className="border-b border-[rgba(200,166,106,0.22)] bg-transparent py-2 text-sm normal-case tracking-normal text-[#F4F0E8] outline-none transition-colors focus:border-[#C8A66A]"
                    />
                  </label>
                  <label className="flex flex-col gap-2 text-[10px] uppercase tracking-[0.3em] text-[rgba(244,240,232,0.62)]">
                    Message <span className="normal-case tracking-normal opacity-60">(optional)</span>
                    <textarea
                      name="message"
                      rows={3}
                      className="resize-none border-b border-[rgba(200,166,106,0.22)] bg-transparent py-2 text-sm normal-case tracking-normal text-[#F4F0E8] outline-none transition-colors focus:border-[#C8A66A]"
                    />
                  </label>
                  <div className="mt-2 flex gap-4">
                    <PrimaryButton type="submit">Send request</PrimaryButton>
                    <GhostButton type="button" onClick={() => setOpen(false)}>
                      Cancel
                    </GhostButton>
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
