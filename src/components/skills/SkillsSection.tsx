"use client";

import { motion } from "framer-motion";
import { transition } from "@/lib/motion";
import FadeContent from "@/components/ui/FadeContent";
import { SectionSkyGlow } from "@/components/nature/SectionSkyGlow";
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

function BrandIcon({
  id,
  isLightSky,
}: {
  id: keyof typeof TECH_ICONS;
  isLightSky: boolean;
}) {
  const icon = TECH_ICONS[id];
  if (!icon) return null;

  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 shrink-0"
      fill={isLightSky ? icon.lightColor : icon.darkColor}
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
      className="pt-2 pb-12 sm:pt-4 sm:pb-16 md:pt-6 md:pb-20 scroll-mt-24"
    >
      <div className="max-w-4xl mx-auto">
        <FadeContent
          blur
          duration={0.95}
          ease="power2.out"
          initialOpacity={0}
          threshold={0.18}
        >
          <div data-wildlife-obstacle className="mb-7 sm:mb-9 w-fit">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--sky-fg)]">
              Technologies I work with
            </h2>
          </div>
        </FadeContent>

        <div className="relative">
          <SectionSkyGlow variant="afterglow" />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ ...transition.medium, delay: 0.08 }}
            data-wildlife-obstacle
            className="relative z-10 w-full rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-900/[0.07] shadow-[0_12px_36px_rgba(15,23,42,0.08)] divide-y divide-slate-900/[0.06]"
          >
            {skillCategories.map((category) => (
              <div
                key={category.title}
                className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5 px-5 sm:px-7 py-4 sm:py-5"
              >
                <span className="sm:w-44 shrink-0 font-sans text-[13.5px] sm:text-sm font-medium tracking-tight text-[var(--sky-fg)]/85">
                  {category.title}
                </span>

                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {category.skills.map((skill) => (
                    <span
                      key={skill.name}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-900/[0.08] bg-slate-900/[0.025] px-2.5 py-1 text-[12px] font-medium text-[var(--sky-fg)] transition-colors hover:bg-slate-900/[0.055]"
                    >
                      <BrandIcon id={skill.iconId} isLightSky={true} />
                      <span>{skill.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
