"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import type { Project } from "@/lib/data/projects";
import { ProjectMedia } from "@/components/work/ProjectMedia";

interface ProjectCardProps {
  project: Project;
  index?: number;
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] },
  }),
};

export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  return (
    <motion.article
      custom={index}
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      data-wildlife-obstacle
    >
      <Link
        href={`/work/${project.slug}`}
        className="group relative flex flex-col overflow-hidden rounded-[1.25rem] bg-[var(--sky-card)] backdrop-blur-md border border-[var(--sky-border)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-[var(--sky-card-hover)] hover:border-[var(--sky-border-strong)] hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(0,0,0,0.16)]"
      >
        {/* ── TOP: Sky-integrated visual stage ── */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden border-b border-[var(--sky-border)]">
          <ProjectMedia project={project} pauseUntilHover />
        </div>

        {/* ── BOTTOM: Centered badge + text + button ── */}
        <div className="flex flex-col items-center gap-3 px-5 sm:px-6 pt-5 pb-6 text-center">
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--sky-dim)]">
            {project.index} | {project.cardLabel}
          </span>

          <h3 className="text-lg md:text-xl font-semibold tracking-[-0.02em] text-[var(--sky-fg)] leading-snug transition-colors duration-300">
            {project.title}
          </h3>

          <p className="text-[13px] text-[var(--sky-muted)] leading-relaxed max-w-[290px]">
            {project.hook}
          </p>

          <span className="mt-1 inline-flex items-center gap-2 rounded-full border border-[var(--sky-border)] bg-[var(--sky-chip)] px-5 py-2 text-[12px] font-medium text-[var(--sky-fg)] transition-all duration-300 group-hover:border-[var(--sky-border-strong)]">
            Read more
            <svg
              className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5"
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
    </motion.article>
  );
}
