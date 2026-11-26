"use client";

import { motion } from "framer-motion";
import { projects } from "@/lib/data/projects";
import { ProjectCard } from "@/components/work/ProjectCard";

export function WorkSection() {
  return (
    <section id="work" className="relative scroll-mt-0 pt-24 pb-24 md:pt-32 md:pb-32">
      <motion.div
        initial={{ opacity: 0, y: 12, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        data-wildlife-obstacle
        className="mb-12 md:mb-16 flex items-baseline gap-4 w-fit"
      >
        <h2 className="text-3xl md:text-[3.25rem] font-bold tracking-tight text-[var(--sky-fg)]">
          Recent projects
        </h2>
        <span className="text-sm font-mono text-[var(--sky-dim)] tabular-nums">
          ({String(projects.length).padStart(2, "0")})
        </span>
      </motion.div>

      {/* 2-column grid on desktop, single column on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
        {projects.map((project, i) => (
          <ProjectCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
