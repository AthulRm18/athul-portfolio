"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { stagger } from "@/lib/motion";
import { site, gmailComposeUrl } from "@/lib/data/site";
import RotatingText from "@/components/ui/RotatingText";

const SPECIALTIES = [
  "Machine Learning",
  "Deep Learning",
  "LLMs",
  "LLM Evals",
  "Agentic AI",
];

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
      className="min-h-screen flex flex-col justify-center pt-20 pb-24 sm:pt-28 sm:pb-24 scroll-mt-24"
    >
      <motion.div
        variants={stagger.container}
        initial="hidden"
        animate="show"
        className="max-w-2xl"
      >
        <motion.h1
          variants={stagger.item}
          data-wildlife-obstacle
          className="flex flex-wrap items-baseline mb-4 text-[clamp(2.25rem,8.5vw,4.35rem)] font-semibold tracking-[-0.04em] leading-[1.06] text-[var(--sky-fg)] w-fit max-w-full"
        >
          <span>
            Hi, I&apos;m{" "}
            <span
              className="italic font-medium tracking-[-0.02em] text-[1.05em] leading-[inherit] align-baseline"
              style={{ fontFamily: "var(--font-name), Georgia, serif" }}
            >
              Athul.
            </span>
          </span>
        </motion.h1>

        <div className="mt-6 sm:mt-8 flex flex-col gap-4 sm:gap-5 max-w-[56ch]">
          <motion.p
            variants={stagger.item}
            data-wildlife-obstacle
            className="text-[16px] sm:text-[17px] md:text-[1.15rem] text-[var(--sky-muted)] leading-snug tracking-tight font-normal flex flex-wrap items-baseline gap-x-[0.28em] gap-y-1"
          >
            <span>I build stuff with</span>
            <RotatingText
              texts={SPECIALTIES}
              mainClassName="inline-flex items-baseline font-semibold text-[var(--sky-fg)] overflow-hidden"
              splitLevelClassName="overflow-hidden"
              effect="slide"
              blur={4}
              staggerFrom="first"
              staggerDuration={0.024}
              rotationInterval={2300}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
            />
          </motion.p>

          <motion.p
            variants={stagger.item}
            data-wildlife-obstacle
            className="text-[14.5px] sm:text-[15px] md:text-[1.02rem] text-[var(--sky-muted)] leading-relaxed tracking-tight"
          >
            My focus is on <InlineChip>AI</InlineChip>,{" "}
            <InlineChip>machine learning</InlineChip>, and{" "}
            <InlineChip>deep learning</InlineChip>, not just as technical fields,
            but as tools to create meaningful impact. I&apos;m constantly improving
            myself through projects, experimentation, and hands-on
            problem-solving.
          </motion.p>

          <motion.p
            variants={stagger.item}
            data-wildlife-obstacle
            className="text-[14.5px] sm:text-[15px] md:text-[1.02rem] text-[var(--sky-muted)] leading-relaxed tracking-tight"
          >
            What drives me most is building solutions that are smart in design,
            practical in use, and capable of improving how people experience
            technology every day.
          </motion.p>
        </div>

        <motion.div
          variants={stagger.item}
          data-wildlife-obstacle
          className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4 w-fit max-w-full"
        >
          <Link
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-[var(--sky-chip)] px-5 py-2.5 text-sm font-medium text-[var(--sky-fg)] backdrop-blur-md shadow-[0_6px_20px_rgba(15,23,42,0.12)] transition-all duration-300 hover:bg-[var(--sky-card-hover)]"
          >
            Let&apos;s connect
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>

          <div className="flex flex-wrap items-center gap-2 sm:gap-x-5 sm:gap-y-2 text-[13.5px] sm:text-[14px] font-sans font-medium text-[var(--sky-fg)] sm:text-[var(--sky-fg)]/85 sm:pl-1">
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
              className="rounded-full bg-[var(--sky-chip)] px-3 py-1.5 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.10)] hover:text-[var(--sky-fg)] transition-colors sm:rounded-none sm:bg-transparent sm:p-0 sm:backdrop-blur-none sm:shadow-none"
            >
              Projects ↓
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
