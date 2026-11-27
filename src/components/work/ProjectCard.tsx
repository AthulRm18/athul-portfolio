"use client";

import Link from "next/link";
import type { Project } from "@/lib/data/projects";
import { ProjectMedia } from "@/components/work/ProjectMedia";
import { ClearingDither } from "@/components/nature/ClearingDither";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article
      data-wildlife-obstacle
      className="w-full"
    >
      <Link
        href={`/work/${project.slug}`}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-[var(--sky-card)] backdrop-blur-xl border border-[var(--sky-border)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[var(--sky-card-hover)] hover:border-[var(--sky-border-strong)] hover:shadow-[0_24px_48px_rgba(0,0,0,0.14)]"
      >
        {/* Subtle pixel shimmer along top edge (mirrors Get in Touch card) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 overflow-hidden rounded-t-3xl"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)",
          }}
        >
          <ClearingDither gap={3} density={0.14} clearing={0.15} className="opacity-70" />
        </div>

        {/* ── TOP: Visual showcase fading softly into card body ── */}
        <div
          className="relative h-40 sm:h-48 w-full overflow-hidden"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 62%, rgba(0,0,0,0) 100%)",
          }}
        >
          <ProjectMedia project={project} pauseUntilHover />
        </div>

        {/* ── BOTTOM: Essentials only — Title, concise hook, action ── */}
        <div className="flex flex-col items-start gap-2 px-6 sm:px-7 pt-1.5 pb-6">
          <h3 className="text-xl sm:text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--sky-fg)] leading-snug">
            {project.title}
          </h3>

          <p className="text-[13.5px] text-[var(--sky-muted)] leading-relaxed line-clamp-2">
            {project.hook}
          </p>

          <span
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[12.5px] font-semibold shadow-sm transition-all duration-300 group-hover:opacity-90"
            style={{
              backgroundColor: "var(--sky-accent)",
              color: "var(--sky-accent-fg)",
            }}
          >
            Read more
            <svg
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
              />
            </svg>
          </span>
        </div>
      </Link>
    </article>
  );
}
