"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { projects, type Project } from "@/lib/data/projects";
import { ProjectCard } from "@/components/work/ProjectCard";

interface ScrollBendCardProps {
  project: Project;
  index: number;
  total: number;
  scrollYProgress: MotionValue<number>;
  velocitySpring: MotionValue<number>;
}

const CARD_HEIGHT_PX = 356;
const CARD_GAP_PX = 52;
const CARD_STEP_PX = CARD_HEIGHT_PX + CARD_GAP_PX;

function ScrollBendCard({
  project,
  index,
  total,
  scrollYProgress,
  velocitySpring,
}: ScrollBendCardProps) {
  const centerProgress = total > 1 ? index / (total - 1) : 0;

  // ReactBits ScrollBend-style cylindrical curve: bends back/forward & scales smoothly relative to focal center
  const distanceFromCenter = useTransform(
    scrollYProgress,
    (p) => (p - centerProgress) * Math.max(1, total - 1)
  );

  const rotateX = useTransform(
    [distanceFromCenter, velocitySpring],
    ([dist, vel]: number[]) => {
      const clampedDist = Math.max(-1.6, Math.min(1.6, dist));
      const velFlex = Math.max(-6, Math.min(6, vel * 0.0028));
      return clampedDist * 14 + velFlex;
    }
  );

  const scale = useTransform(
    [distanceFromCenter, velocitySpring],
    ([dist, vel]: number[]) => {
      const absD = Math.min(1.6, Math.abs(dist));
      const speedPinch = Math.min(0.03, Math.abs(vel) * 0.000018);
      return 1 - absD * 0.075 - speedPinch;
    }
  );

  const opacity = useTransform(distanceFromCenter, [-1.5, -0.85, 0, 0.85, 1.5], [
    0.18,
    0.62,
    1,
    0.62,
    0.18,
  ]);

  const zOffset = useTransform(distanceFromCenter, [-1.4, 0, 1.4], [-42, 0, -42]);

  return (
    <motion.div
      style={{
        height: CARD_HEIGHT_PX,
        marginBottom: CARD_GAP_PX,
        rotateX,
        scale,
        opacity,
        z: zOffset,
        transformPerspective: 1100,
        transformStyle: "preserve-3d",
      }}
      className="w-full origin-center will-change-transform"
    >
      <ProjectCard project={project} />
    </motion.div>
  );
}

export function WorkSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Smooth scroll progress so fast wheel flicks glide smoothly through all projects
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.35,
  });

  const { scrollY } = useScroll();
  const rawVelocity = useVelocity(scrollY);
  const velocitySpring = useSpring(rawVelocity, {
    stiffness: 220,
    damping: 32,
    mass: 0.5,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx = Math.min(
      projects.length - 1,
      Math.max(0, Math.round(latest * (projects.length - 1)))
    );
    setActiveIndex(idx);
  });

  // Translate stack so card 0 starts centered at progress 0 and last card ends centered at progress 1
  const totalTravelPx = (projects.length - 1) * CARD_STEP_PX;
  const trackY = useTransform(smoothProgress, [0, 1], [0, -totalTravelPx]);

  const scrollToProject = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY =
      docTop + (projects.length > 1 ? (idx / (projects.length - 1)) * scrollable : 0);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative scroll-mt-0"
      style={{ height: `${Math.max(200, projects.length * 64)}vh` }}
    >
      {/* Sticky sky-blended showcase driven smoothly by page scroll */}
      <div className="sticky top-12 sm:top-14 flex flex-col justify-start min-h-[84vh] pt-4 pb-2 sm:pt-6">
        <div className="mx-auto w-full max-w-[620px]">
          <motion.div
            initial={{ opacity: 0, y: 12, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            data-wildlife-obstacle
            className="mb-4 md:mb-5 flex items-baseline justify-between px-1"
          >
            <div className="flex items-baseline gap-3">
              <h2 className="text-3xl md:text-[3rem] font-bold tracking-tight text-[var(--sky-fg)]">
                Recent projects
              </h2>
              <span className="text-sm font-mono text-[var(--sky-dim)] tabular-nums">
                ({String(projects.length).padStart(2, "0")})
              </span>
            </div>

            <span className="text-xs font-mono text-[var(--sky-dim)] tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(projects.length).padStart(2, "0")}
            </span>
          </motion.div>

          {/* Scroll-Bend Masked Window — wide clear focal band with gentle outer sky fade */}
          <div className="relative flex items-center gap-5">
            <div
              className="relative h-[min(82vh,700px)] min-h-[500px] w-full overflow-hidden"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 6%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 86%, rgba(0,0,0,0.45) 94%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 6%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 86%, rgba(0,0,0,0.45) 94%, transparent 100%)",
              }}
            >
              {/* Center active card vertically inside the tall viewport window */}
              <motion.div
                style={{
                  y: trackY,
                  paddingTop: "clamp(42px, calc(min(82vh, 700px) * 0.5 - 178px), 172px)",
                }}
                className="w-full px-1 sm:px-2"
              >
                {projects.map((project, i) => (
                  <ScrollBendCard
                    key={project.id}
                    project={project}
                    index={i}
                    total={projects.length}
                    scrollYProgress={smoothProgress}
                    velocitySpring={velocitySpring}
                  />
                ))}
              </motion.div>
            </div>

            {/* Minimal right progress indicator rail (matches ReactBits ScrollBend) */}
            <div
              className="hidden sm:flex flex-col items-center gap-2.5 py-2"
              aria-label="Project scroll navigation"
            >
              {projects.map((p, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => scrollToProject(idx)}
                    title={p.title}
                    aria-label={`Jump to ${p.title}`}
                    className={`w-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "h-6 bg-[var(--sky-fg)] opacity-85"
                        : "h-1.5 bg-[var(--sky-fg)] opacity-25 hover:opacity-55"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
