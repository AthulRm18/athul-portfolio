"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useIsDark } from "@/components/nature/NatureThemeContext";
import type { Project } from "@/lib/data/projects";
import { themeFor } from "@/components/work/cardThemes";
import { PixelCardBackdrop } from "@/components/work/PixelCardBackdrop";

interface ProjectCardProps {
  project: Project;
  onCardClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function ProjectCard({ project, onCardClick }: ProjectCardProps) {
  const theme = themeFor(project.slug, useIsDark());

  return (
    <article data-wildlife-obstacle className="w-full select-none">
      <Link
        href={`/work/${project.slug}`}
        onClick={onCardClick}
        draggable={false}
        className="group flex flex-col rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
      >
        <div className="relative aspect-[400/236] w-full overflow-hidden rounded-3xl">
          <PixelCardBackdrop theme={theme} />

          {/* Cut off by the panel edge; .project-shot rises when its slide is raised */}
          {project.media && (
            <div className="project-shot absolute inset-x-[6%] top-[10%] aspect-[16/10] overflow-hidden rounded-[8px]">
              <Image
                src={project.media.src}
                alt={project.media.alt}
                fill
                sizes="(min-width: 640px) 352px, 252px"
                draggable={false}
                className="object-cover object-top transition-[filter] duration-300 night:brightness-[0.8]"
              />
            </div>
          )}
        </div>

        {/* Caption on the paper below the panel */}
        <div className="pt-4 px-0.5">
          <h3 className="mb-1 text-base font-medium leading-6 text-slate-900 night:text-slate-100">
            {project.title}
          </h3>
          <p className="text-sm leading-5 text-slate-600 night:text-slate-300 line-clamp-2 min-h-[2.65em]">
            {project.hook}
          </p>

          <span className="mt-2 inline-flex items-center gap-0.5 text-[13px] font-medium text-blue-700 transition-colors group-hover:text-blue-800 night:text-blue-300 night:group-hover:text-blue-200">
            <span>Read more</span>
            <ChevronRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
