"use client";

import { site } from "@/lib/data/site";
import { ContactSection } from "@/components/contact/ContactSection";

export function PondFooter() {
  return (
    <footer
      id="contact"
      data-footer-sky
      className="relative min-h-[88vh] sm:min-h-[90vh] flex flex-col justify-between pt-[13vh] sm:pt-[15vh] pb-16 sm:pb-5 scroll-mt-14"
    >
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-8 pt-[5vh] sm:pt-[7vh]">
        <ContactSection />
      </div>
      <div className="w-full px-5 sm:px-8 flex items-end justify-start pointer-events-none">
        <div className="pointer-events-auto text-xs sm:text-[13px] font-sans font-medium tracking-tight text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
          © {new Date().getFullYear()} {site.name}
        </div>
      </div>
    </footer>
  );
}
