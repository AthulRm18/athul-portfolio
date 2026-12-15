"use client";

import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { transition } from "@/lib/motion";
import FadeContent from "@/components/ui/FadeContent";
import { TECH_ICONS } from "@/components/skills/techIcons";

interface Skill {
  name: string;
  iconId: keyof typeof TECH_ICONS;
}

interface SkillCategory {
  title: string;
  skills: Skill[];
}

const skillCategories: SkillCategory[] = [
  {
    title: "AI & ML",
    skills: [
      { name: "Python", iconId: "python" },
      { name: "PyTorch", iconId: "pytorch" },
      { name: "TensorFlow", iconId: "tensorflow" },
      { name: "Keras", iconId: "keras" },
      { name: "scikit-learn", iconId: "scikitlearn" },
      { name: "Pandas", iconId: "pandas" },
      { name: "NumPy", iconId: "numpy" },
    ],
  },
  {
    title: "LLMs & Agents",
    skills: [
      { name: "Gemini", iconId: "gemini" },
      { name: "Anthropic", iconId: "anthropic" },
      { name: "LangChain", iconId: "langchain" },
      { name: "LangGraph", iconId: "langgraph" },
      { name: "Hugging Face", iconId: "huggingface" },
    ],
  },
  {
    title: "Full-Stack & Systems",
    skills: [
      { name: "TypeScript", iconId: "typescript" },
      { name: "Next.js", iconId: "nextjs" },
      { name: "React", iconId: "react" },
      { name: "Node.js", iconId: "nodejs" },
      { name: "FastAPI", iconId: "fastapi" },
      { name: "C", iconId: "c" },
      { name: "Java", iconId: "java" },
    ],
  },
  {
    title: "Cloud & Data",
    skills: [
      { name: "Docker", iconId: "docker" },
      { name: "Kubernetes", iconId: "kubernetes" },
      { name: "Google Cloud", iconId: "gcp" },
      { name: "PostgreSQL", iconId: "postgresql" },
      { name: "MongoDB", iconId: "mongodb" },
      { name: "Redis", iconId: "redis" },
    ],
  },
];

function BrandIcon({ id }: { id: keyof typeof TECH_ICONS }) {
  const icon = TECH_ICONS[id];
  if (!icon) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 shrink-0 fill-[var(--icon-day)] night:fill-[var(--icon-night)]"
      style={{ "--icon-day": icon.lightColor, "--icon-night": icon.darkColor } as CSSProperties}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="pt-16 sm:pt-24 scroll-mt-[var(--frame-header)]"
    >
      <div>
        <FadeContent
          duration={0.5}
          ease="power2.out"
          initialOpacity={0}
          threshold={0.06}
        >
          <div data-wildlife-obstacle className="mb-10 sm:mb-14 w-fit">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-medium tracking-[-0.02em] text-[var(--sky-fg)]">
              Technologies I work with
            </h2>
          </div>
        </FadeContent>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...transition.medium, delay: 0.08 }}
          data-wildlife-obstacle
        >
          {skillCategories.map((category) => (
            <div
              key={category.title}
              className="frame-row grid gap-4 py-6 sm:py-8 md:grid-cols-[12rem_1fr] md:gap-8"
            >
              <h3 className="text-base font-medium leading-6 text-[var(--sky-fg)]">
                {category.title}
              </h3>

              <ul className="flex flex-wrap gap-x-6 gap-y-3">
                {category.skills.map((skill) => (
                  <li
                    key={skill.name}
                    className="inline-flex items-center gap-2 text-sm leading-6 text-[var(--sky-muted)]"
                  >
                    <BrandIcon id={skill.iconId} />
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
