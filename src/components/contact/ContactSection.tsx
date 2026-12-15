"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Loader2, Send, X } from "lucide-react";
import { site, gmailComposeUrl } from "@/lib/data/site";

const WEB3FORMS_KEY = "1ecec8e7-6d75-41d4-9c4b-803d8299fc78";

export function ContactSection() {
  const [composerOpen, setComposerOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [copied, setCopied] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          name: formData.name,
          email: formData.email,
          message: formData.message,
          from_name: "Portfolio Contact Form",
          subject: `New message from ${formData.name}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatus("sent");
        setFormData({ name: "", email: "", message: "" });
        setTimeout(() => {
          setStatus("idle");
          setComposerOpen(false);
        }, 2400);
      } else {
        setStatus("error");
        setTimeout(() => setStatus("idle"), 4000);
      }
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 4000);
    }
  };

  return (
    <section className="w-full">
      <div className="max-w-xl mx-auto text-center">
        <div
          data-wildlife-obstacle
          data-sky-text="footer"
          className="flex flex-col items-center transition-[opacity,transform,filter] duration-150 ease-out"
          style={{
            opacity: "var(--footer-contact-reveal, 1)",
            transform:
              "translate3d(0, calc((1 - var(--footer-contact-reveal, 1)) * 18px), 0)",
            filter:
              "blur(calc((1 - var(--footer-contact-reveal, 1)) * 6px))",
          }}
        >
          <h2 data-sky-block className="text-3xl sm:text-[2.75rem] font-medium tracking-[-0.02em] text-[var(--sky-fg)] leading-tight">
            Get in touch
          </h2>

          <p data-sky-block className="mt-3.5 max-w-md text-[14px] sm:text-[15px] text-[var(--sky-fg)]/90 sm:text-[var(--sky-muted)] leading-relaxed">
            Have a project, idea, or role in mind? I&apos;d love to hear from
            you. Tell me a little about it.
          </p>

          {/* Direct email link + copy action floating cleanly on sky */}
          <div data-sky-block className="mt-4 inline-flex items-center gap-1.5 sm:gap-2 text-sm text-[var(--sky-fg)] rounded-full bg-[var(--sky-chip)] pl-3.5 pr-1.5 py-1 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] sm:rounded-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:shadow-none">
            <a
              href={gmailComposeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 decoration-[var(--sky-fg)]/40 sm:decoration-[var(--sky-border-strong)] font-medium hover:opacity-80 transition-opacity"
            >
              {site.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title="Copy email address"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--sky-fg)]/85 sm:text-[var(--sky-muted)] hover:text-[var(--sky-fg)] hover:bg-[var(--sky-chip)] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Floating pill CTAs matching open-sky minimalism */}
          <div data-sky-block className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--sky-fg)] px-5 py-2.5 text-sm font-medium text-[var(--sky-fg-inverse)] transition-opacity duration-150 hover:opacity-85 cursor-pointer"
            >
              <span>Let&apos;s connect</span>
              <Send className="w-3.5 h-3.5 opacity-80" />
            </button>

            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-[var(--sky-chip)] px-4 py-2.5 text-sm font-medium text-[var(--sky-fg)] backdrop-blur-md shadow-[0_4px_16px_rgba(15,23,42,0.10)] transition-colors hover:bg-[var(--sky-card-hover)]"
            >
              LinkedIn
            </a>

            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-[var(--sky-chip)] px-4 py-2.5 text-sm font-medium text-[var(--sky-fg)] backdrop-blur-md shadow-[0_4px_16px_rgba(15,23,42,0.10)] transition-colors hover:bg-[var(--sky-card-hover)]"
            >
              GitHub
            </a>
          </div>
        </div>

        {/* Expandable compact glass message form when "Let's connect" is toggled */}
        <AnimatePresence>
          {composerOpen && (
            <motion.form
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleSubmit}
              className="mt-6 rounded-2xl border border-[var(--sky-border)] bg-[var(--sky-card)] p-5 sm:p-6 text-left backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.14)]"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--sky-muted)]">
                  Send a quick note
                </span>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label="Close message form"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--sky-dim)] hover:text-[var(--sky-fg)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[var(--sky-muted)] mb-1"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[var(--sky-border)] bg-[var(--sky-input)] px-3.5 py-2 text-sm text-[var(--sky-fg)] placeholder:text-[var(--sky-dim)] focus:outline-none focus:border-[var(--sky-border-strong)] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[var(--sky-muted)] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[var(--sky-border)] bg-[var(--sky-input)] px-3.5 py-2 text-sm text-[var(--sky-fg)] placeholder:text-[var(--sky-dim)] focus:outline-none focus:border-[var(--sky-border-strong)] transition-colors"
                  />
                </div>
              </div>

              <div className="mt-3.5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[var(--sky-muted)] mb-1"
                >
                  Message
                </label>
                <textarea
                  data-lenis-prevent
                  id="contact-message"
                  name="message"
                  required
                  rows={3}
                  placeholder="What would you like to say?"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[var(--sky-border)] bg-[var(--sky-input)] px-3.5 py-2 text-sm text-[var(--sky-fg)] placeholder:text-[var(--sky-dim)] focus:outline-none focus:border-[var(--sky-border-strong)] transition-colors resize-none"
                />
              </div>

              <div className="mt-4 flex justify-end">
                <motion.button
                  type="submit"
                  whileTap={status === "idle" ? { scale: 0.96 } : undefined}
                  disabled={status === "sending" || status === "sent"}
                  className={`group inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2 text-xs font-medium backdrop-blur-md shadow-sm transition-[background-color,border-color,color,opacity] duration-150 cursor-pointer ${
                    status === "error"
                      ? "border-red-500/40 bg-red-500/15 text-[var(--sky-fg)]"
                      : "border-[var(--sky-border-strong)] bg-[var(--sky-chip)] text-[var(--sky-fg)] hover:bg-[var(--sky-card-hover)]"
                  } ${
                    status === "sending"
                      ? "opacity-75 cursor-wait"
                      : status === "sent"
                        ? "cursor-default"
                        : ""
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {status === "sending" && (
                      <motion.span
                        key="sending"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Loader2 className="w-3.5 h-3.5 animate-spin opacity-80" />
                        <span>Sending...</span>
                      </motion.span>
                    )}

                    {status === "idle" && (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Send className="w-3.5 h-3.5 opacity-80 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        <span>Send message</span>
                      </motion.span>
                    )}

                    {status === "sent" && (
                      <motion.span
                        key="sent"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      >
                        Message sent
                      </motion.span>
                    )}

                    {status === "error" && (
                      <motion.span
                        key="error"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span>Couldn&apos;t send, please try again</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
