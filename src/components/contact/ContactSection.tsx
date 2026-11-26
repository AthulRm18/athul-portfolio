"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Send } from "lucide-react";
import { transition } from "@/lib/motion";
import { site, gmailComposeUrl } from "@/lib/data/site";
import { ClearingDither } from "@/components/nature/ClearingDither";

const WEB3FORMS_KEY = "1ecec8e7-6d75-41d4-9c4b-803d8299fc78";

export function ContactSection() {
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
        setTimeout(() => setStatus("idle"), 4000);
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
    <section id="contact" className="pt-6 pb-8 sm:pt-10 sm:pb-12 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={transition.medium}
          data-wildlife-obstacle
          className="relative rounded-2xl border border-[var(--sky-border)] bg-[var(--sky-contact-card)] text-[var(--sky-fg)] shadow-[0_24px_60px_rgba(0,0,0,0.16)] backdrop-blur-xl transition-colors duration-500"
        >
          {/* Subtle sun-synced ambient radiance along top of the card */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-44 rounded-t-2xl"
            style={{
              background:
                "radial-gradient(ellipse 80% 90% at 50% 0%, var(--sky-contact-glow), transparent 75%)",
            }}
          />

          {/* shadcn.io halftone clearing dither synced to active sky & sun color */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <ClearingDither gap={3} density={0.2} clearing={1} />
          </div>

          {/* Centered top pill synced to solar accent */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20">
            <span
              className="inline-flex items-center rounded-full px-4 py-1 text-xs font-semibold tracking-tight shadow-sm transition-colors duration-500"
              style={{
                backgroundColor: "var(--sky-accent)",
                color: "var(--sky-accent-fg)",
              }}
            >
              Contact
            </span>
          </div>

          {/* Card Content */}
          <div className="relative z-10 px-5 pt-11 pb-6 sm:px-8 sm:pt-12 sm:pb-8">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--sky-fg)]">
                Get in Touch
              </h2>
              <p className="mt-3 text-[13.5px] sm:text-sm text-[var(--sky-muted)] leading-relaxed">
                Have a project, idea, or role in mind? Feel free to reach me{" "}
                <a
                  href={gmailComposeUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 font-medium hover:opacity-80 transition-opacity"
                  style={{ color: "var(--sky-fg)" }}
                >
                  by email
                </a>{" "}
                — I&apos;d love to hear from you.
              </p>

              {/* Contact links & copyable email pill synced with sky */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold shadow-sm transition-all duration-300 hover:opacity-90 cursor-pointer break-all"
                  style={{
                    backgroundColor: "var(--sky-accent)",
                    color: "var(--sky-accent-fg)",
                  }}
                  title="Copy email address"
                >
                  <span>{site.email}</span>
                  {copied ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  )}
                </button>

                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-[var(--sky-border)] bg-[var(--sky-chip)] px-3.5 py-2 text-xs font-medium text-[var(--sky-fg)] transition-colors hover:bg-[var(--sky-card-hover)]"
                >
                  LinkedIn
                </a>

                <a
                  href={site.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-[var(--sky-border)] bg-[var(--sky-chip)] px-3.5 py-2 text-xs font-medium text-[var(--sky-fg)] transition-colors hover:bg-[var(--sky-card-hover)]"
                >
                  GitHub
                </a>
              </div>
            </div>

            {/* Inner bordered Web3Forms container */}
            <form
              onSubmit={handleSubmit}
              className="mt-7 sm:mt-8 rounded-xl border border-[var(--sky-border)] bg-[var(--sky-contact-inner)] p-4 sm:p-6 flex flex-col gap-4 transition-colors duration-500"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[var(--sky-muted)] mb-1.5"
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
                    className="w-full rounded-lg border border-[var(--sky-border)] bg-[var(--sky-input)] px-3.5 py-2.5 text-sm text-[var(--sky-fg)] placeholder:text-[var(--sky-dim)] focus:outline-none focus:border-[var(--sky-border-strong)] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[var(--sky-muted)] mb-1.5"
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
                    className="w-full rounded-lg border border-[var(--sky-border)] bg-[var(--sky-input)] px-3.5 py-2.5 text-sm text-[var(--sky-fg)] placeholder:text-[var(--sky-dim)] focus:outline-none focus:border-[var(--sky-border-strong)] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[var(--sky-muted)] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  placeholder="What would you like to say?"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[var(--sky-border)] bg-[var(--sky-input)] px-3.5 py-2.5 text-sm text-[var(--sky-fg)] placeholder:text-[var(--sky-dim)] focus:outline-none focus:border-[var(--sky-border-strong)] transition-colors resize-none"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={status === "sending" || status === "sent"}
                  className={`
                    w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold shadow-sm transition-all duration-200 hover:opacity-90 cursor-pointer
                    ${
                      status === "sent"
                        ? "bg-emerald-500/20 border border-emerald-400/40 text-emerald-500"
                        : status === "error"
                          ? "bg-red-500/20 border border-red-400/40 text-red-500"
                          : "hover:opacity-90"
                    }
                    disabled:opacity-60 disabled:cursor-not-allowed
                  `}
                  style={
                    status === "idle" || status === "sending"
                      ? {
                          backgroundColor: "var(--sky-accent)",
                          color: "var(--sky-accent-fg)",
                        }
                      : undefined
                  }
                >
                  {status === "sending" && (
                    <>
                      <svg
                        className="animate-spin h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Sending...
                    </>
                  )}
                  {status === "idle" && (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Send message
                    </>
                  )}
                  {status === "sent" && "Message sent!"}
                  {status === "error" && "Error — try again"}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
