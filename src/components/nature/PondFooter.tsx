"use client";

import { site } from "@/lib/data/site";

export function PondFooter() {
  return (
    <footer className="relative min-h-[88vh] sm:min-h-[92vh] flex flex-col justify-end pb-20 sm:pb-6 pointer-events-none">
      <div className="w-full px-5 sm:px-8 flex items-end justify-start">
        <div className="pointer-events-auto text-xs sm:text-[13px] font-sans tracking-tight text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
          © {new Date().getFullYear()} {site.name}
        </div>
      </div>
    </footer>
  );
}
