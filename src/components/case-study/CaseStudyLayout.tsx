"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { Project } from "@/lib/data/projects";
import { CASE_STUDY_SECTIONS } from "@/lib/data/projects";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { ScrollSection } from "@/components/case-study/ScrollSection";
import { Reveal } from "@/components/case-study/Reveal";
import { CaseStudyAmbient } from "@/components/case-study/CaseStudyAmbient";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { ease, stagger } from "@/lib/motion";
import { themeFor } from "@/components/work/cardThemes";
import { PixelCardBackdrop } from "@/components/work/PixelCardBackdrop";

interface CaseStudyLayoutProps {
  project: Project;
}

const SECTION_SLUGS: Record<(typeof CASE_STUDY_SECTIONS)[number], string> = {
  Overview: "overview",
  Highlights: "highlights",
  Context: "context",
  Architecture: "architecture",
  Results: "results",
};

export function CaseStudyLayout({ project }: CaseStudyLayoutProps) {
  const sectionIds = [
    ...CASE_STUDY_SECTIONS.map((s) => SECTION_SLUGS[s]),
    "limitations",
  ];
  const { activeId, scrollTo } = useScrollSpy(sectionIds);
  const s = project.sections;
  // The same time of day as this project's card, in its night colours to suit the black page
  const theme = themeFor(project.slug, true);
  const accent = `rgb(${theme.glowRgb.join(" ")})`;

  return (
    <div className="pt-28 pb-24 relative min-h-screen">
      {/* The screenshot leads when there is one; the drawn scene only fills in when there isn't */}
      {!project.media && <CaseStudyAmbient category={project.categoryType} />}
      <div className="max-w-6xl mx-auto px-6 md:px-8 relative z-10">
        <div className="mb-12 flex items-center justify-between gap-4 lg:pr-[calc(220px+3.5rem)] xl:pr-[calc(220px+5rem)]">
          <Link
            href="/#work"
            className="group inline-flex items-center gap-1.5 text-sm text-dim hover:text-fg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Projects
          </Link>
          {project.github && <ExternalLink href={project.github}>GitHub</ExternalLink>}
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(180px,220px)] lg:gap-14 xl:gap-20">
          <div>
            {/* ── Hero header ────────────────────────────────── */}
            <motion.header
              variants={stagger.container}
              initial="hidden"
              animate="show"
              className="relative mb-6 pb-10 border-b border-border overflow-hidden"
            >

              {/* Meta row — sits above ambient (z-10) */}
              <motion.div
                variants={stagger.item}
                className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-2 mb-5 text-sm text-dim"
              >
                {project.event && <span>{project.event}</span>}
                {project.readTime && (
                  <span className="tabular-nums">{project.readTime} read</span>
                )}
              </motion.div>

              {/* Title — z-10 so it layers above ambient */}
              <motion.h1
                variants={stagger.item}
                className="relative z-10 text-[clamp(2.5rem,6vw,3.75rem)] font-medium tracking-[-0.035em] leading-[1.04]"
              >
                {project.title}
              </motion.h1>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 18, filter: "blur(10px)" },
                  show: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.8, ease: ease.reveal, delay: 0.05 },
                  },
                }}
                className="relative z-10 mt-4 text-xl md:text-2xl tracking-[-0.015em] leading-snug text-muted text-balance max-w-2xl"
              >
                {project.tagline}
              </motion.p>

              {/* The card's panel from the home page, opened up wide */}
              {project.media && (
                <motion.div
                  variants={stagger.item}
                  className="relative z-10 mt-10 aspect-[16/9] sm:aspect-[2/1] w-full overflow-hidden rounded-3xl"
                >
                  <PixelCardBackdrop theme={theme} />
                  <div className="absolute inset-x-[6%] top-[9%] aspect-[16/10] overflow-hidden rounded-[10px] shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
                    <Image
                      src={project.media.src}
                      alt={project.media.alt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 700px, 88vw"
                      className="object-cover object-top"
                    />
                  </div>
                </motion.div>
              )}
            </motion.header>

            {/* Mobile section nav */}
            <nav
              className="lg:hidden flex gap-2 overflow-x-auto pb-6 mb-2 scrollbar-none"
              aria-label="Jump to section"
            >
              {[...CASE_STUDY_SECTIONS, "Limitations" as const].map((label) => {
                const id =
                  label === "Limitations"
                    ? "limitations"
                    : SECTION_SLUGS[label as keyof typeof SECTION_SLUGS];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollTo(id)}
                    className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition-colors ${
                      activeId === id
                        ? "border-border-strong text-fg"
                        : "border-border text-dim"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>

            {/* ── Content sections ───────────────────────────── */}
            <ScrollSection id="overview" label="Overview">
              <p className="text-muted leading-relaxed text-base md:text-lg max-w-2xl">
                {s.overview}
              </p>
              {project.metrics && (
                <div className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
                  {project.metrics.map((m) => (
                    <div key={m.label}>
                      <p className="text-2xl md:text-3xl font-semibold tracking-tight">
                        {m.value}
                      </p>
                      <p className="text-xs text-dim mt-1">{m.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollSection>

            <ScrollSection id="highlights" label="Highlights">
              <ul className="space-y-5 max-w-2xl">
                {s.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex gap-4 text-muted leading-relaxed text-pretty"
                  >
                    {/* One pixel of the card's sky, in place of a bullet */}
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] size-1.5 shrink-0"
                      style={{ background: accent }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </ScrollSection>

            <ScrollSection id="context" label="Context">
              <div className="space-y-10 max-w-2xl">
                {(
                  [
                    ["Idea", s.idea],
                    ["Problem", s.problem],
                    ["Approach", s.thoughtProcess],
                  ] as const
                ).map(([heading, text], i) => (
                  <div key={heading}>
                    <Reveal delay={i * 0.05} variant="heading">
                      <h3 className="text-sm font-medium text-fg mb-2">{heading}</h3>
                    </Reveal>
                    <p className="text-muted leading-relaxed text-pretty">{text}</p>
                  </div>
                ))}
              </div>
            </ScrollSection>

            <ScrollSection id="architecture" label="Architecture">
              <ul className="space-y-4 max-w-2xl mb-8">
                {s.architecture.map((item, i) => (
                  <li
                    key={item}
                    className="flex gap-4 text-sm text-muted leading-relaxed"
                  >
                    <span className="text-xs text-dim w-6 shrink-0 pt-0.5 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-dim">{project.categories.join(" · ")}</p>
            </ScrollSection>

            <ScrollSection id="results" label="Results">
              <p className="text-muted leading-relaxed text-base md:text-lg max-w-2xl">
                {s.results}
              </p>
            </ScrollSection>

            <ScrollSection id="limitations" label="Limitations">
              <p className="text-muted text-base md:text-lg leading-relaxed max-w-2xl text-pretty">
                {s.limitations}
              </p>
            </ScrollSection>
          </div>

          {/* ── Sidebar: contents nav only (no media box) ──── */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <nav className="space-y-1" aria-label="Jump to section">
                <p className="text-sm font-medium text-fg mb-3">On this page</p>
                {[...CASE_STUDY_SECTIONS, "Limitations" as const].map((label) => {
                  const id =
                    label === "Limitations"
                      ? "limitations"
                      : SECTION_SLUGS[label as keyof typeof SECTION_SLUGS];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => scrollTo(id)}
                      className={`block w-full text-left text-sm py-1.5 transition-colors duration-300 ${
                        activeId === id ? "text-fg" : "text-dim hover:text-muted"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
