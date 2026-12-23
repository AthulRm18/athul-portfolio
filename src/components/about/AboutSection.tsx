"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { site, gmailComposeUrl } from "@/lib/data/site";
import RotatingText from "@/components/ui/RotatingText";

const SPECIALTIES = [
  "Machine Learning",
  "Deep Learning",
  "LLMs",
  "LLM Evals",
  "Agentic AI",
];

/** Each block rises a little after the one before it (see .hero-rise in globals.css) */
const rise = (order: number) => ({ animationDelay: `${0.12 + order * 0.08}s` });

function InlineChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-medium text-[var(--sky-fg)]">
      {children}
    </span>
  );
}

export function AboutSection() {
  return (
    <section
      id="about"
      className="min-h-[calc(100svh-var(--frame-header)-var(--frame-foot)-var(--frame-nav))] flex flex-col justify-center py-16 scroll-mt-[var(--frame-header)]"
    >
      <div
        data-sky-text="hero"
        className="mx-auto flex w-full max-w-2xl flex-col items-center text-center"
      >
        <h1
          data-wildlife-obstacle
          data-sky-block
          className="hero-rise mb-4 text-[clamp(2.25rem,8.5vw,4.35rem)] font-medium tracking-[-0.035em] leading-[1.06] text-[var(--sky-fg)] w-fit max-w-full"
          style={{ ...rise(0), fontFamily: "var(--font-inter), var(--font-sans), sans-serif" }}
        >
          Hi, I&apos;m Athul.
        </h1>

        <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:gap-5 max-w-[60ch]">
          <p
            style={rise(1)}
            data-wildlife-obstacle
            data-sky-block
            className="hero-rise text-base sm:text-lg text-[var(--sky-muted)] leading-snug font-normal flex flex-wrap items-baseline justify-center gap-x-[0.28em] gap-y-1"
          >
            <span>I build stuff with</span>
            <RotatingText
              texts={SPECIALTIES}
              // Glides to the width of each word, so the centred line never jumps
              highlight
              highlightColor="transparent"
              mainClassName="inline-flex items-baseline font-semibold text-[var(--sky-fg)] !p-0"
              splitLevelClassName="overflow-hidden"
              effect="slide"
              blur={4}
              staggerFrom="first"
              staggerDuration={0.024}
              rotationInterval={2300}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
            />
          </p>

          <p
            style={rise(2)}
            data-wildlife-obstacle
            data-sky-block
            className="hero-rise text-balance text-[15px] md:text-base text-[var(--sky-muted)] leading-relaxed"
          >
            I work across <InlineChip>AI</InlineChip>,{" "}
            <InlineChip>machine learning</InlineChip> and{" "}
            <InlineChip>deep learning</InlineChip>, and I learn by shipping
            projects end to end, from the model to the interface people
            actually use.
          </p>

          <p
            style={rise(3)}
            data-wildlife-obstacle
            data-sky-block
            className="hero-rise text-balance text-[15px] md:text-base text-[var(--sky-muted)] leading-relaxed"
          >
            Right now I&apos;m deep in <InlineChip>LLM agents</InlineChip> and{" "}
            <InlineChip>evals</InlineChip>: building agents that plan and use
            tools reliably, and measuring whether they actually do what
            they&apos;re supposed to.
          </p>
        </div>

        <div
          style={rise(4)}
          data-wildlife-obstacle
          data-sky-block
          className="hero-rise mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-4 w-fit max-w-full"
        >
          <Link
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-[var(--sky-fg)] px-5 py-2.5 text-sm font-medium text-[var(--sky-fg-inverse)] transition-opacity duration-150 hover:opacity-85"
          >
            Let&apos;s connect
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-x-5 sm:gap-y-2 text-[13.5px] sm:text-[14px] font-sans font-medium text-[var(--sky-fg)] sm:text-[var(--sky-fg)]/85 sm:pl-1">
            <a
              href={gmailComposeUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[var(--sky-chip)] px-3 py-1.5 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] hover:text-[var(--sky-fg)] transition-colors sm:rounded-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:shadow-none"
            >
              Email
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[var(--sky-chip)] px-3 py-1.5 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] hover:text-[var(--sky-fg)] transition-colors sm:rounded-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:shadow-none"
            >
              GitHub
            </a>
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[var(--sky-chip)] px-3 py-1.5 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] hover:text-[var(--sky-fg)] transition-colors sm:rounded-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:shadow-none"
            >
              LinkedIn
            </a>
            <Link
              href="#work"
              className="inline-flex items-center gap-1 rounded-full bg-[var(--sky-chip)] px-3 py-1.5 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] hover:text-[var(--sky-fg)] transition-colors sm:rounded-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:shadow-none"
            >
              Projects
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
