"use client";

import { useState } from "react";
import type { Project } from "@/lib/data/projects";
import { AnimatedProjectVisual } from "@/components/work/AnimatedProjectVisual";

interface ProjectMediaProps {
  project: Project;
  className?: string;
  pauseUntilHover?: boolean;
  play?: boolean;
}

export function ProjectMedia({
  project,
  className = "",
  pauseUntilHover = false,
  play = true,
}: ProjectMediaProps) {
  const [hovered, setHovered] = useState(false);
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const media = project.media;
  const shouldPlay = !pauseUntilHover || hovered;
  const showOverlay = media && !mediaError && mediaLoaded;

  return (
    <div
      className={`relative min-h-[200px] md:min-h-full overflow-hidden ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Interactive SaaS isometric Hairline figure */}
      <AnimatedProjectVisual category={project.categoryType} play={play} />

      {/* Media overlays on top once loaded */}
      {media && media.type === "video" && (
        <video
          src={media.src}
          poster={media.poster}
          autoPlay={shouldPlay}
          muted
          loop
          playsInline
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
          style={{ opacity: showOverlay ? 0.92 : 0 }}
          onCanPlay={() => setMediaLoaded(true)}
          onError={() => setMediaError(true)}
        />
      )}

      {media && media.type === "gif" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
          style={{ opacity: showOverlay ? 0.92 : 0 }}
          onLoad={() => setMediaLoaded(true)}
          onError={() => setMediaError(true)}
        />
      )}

      {media && media.type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={media.src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
          style={{ opacity: showOverlay ? 1 : 0 }}
          onLoad={() => setMediaLoaded(true)}
          onError={() => setMediaError(true)}
        />
      )}
    </div>
  );
}
