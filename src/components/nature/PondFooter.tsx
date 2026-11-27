"use client";

import { site } from "@/lib/data/site";

export function PondFooter() {
  return (
    <footer className="relative min-h-[60vh] sm:min-h-[64vh] flex flex-col justify-end pb-16 sm:pb-6 pointer-events-none">
      <div className="w-full px-5 sm:px-8 flex items-end justify-start">
        <div className="pointer-events-auto text-xs sm:text-[13px] font-sans font-medium tracking-tight text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
          © {new Date().getFullYear()} {site.name}
        </div>
      </div>
    </footer>
  );
}
