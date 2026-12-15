"use client";

import { site } from "@/lib/data/site";
import { ContactSection } from "@/components/contact/ContactSection";
import { FrameRule } from "@/components/layout/PageFrame";

export function PondFooter() {
  return (
    <footer id="contact" className="scroll-mt-[var(--frame-header)]">
      {/* Open window onto the fixed lake scene, bounded by the rails and rules */}
      <div
        data-footer-sky
        className="frame-column min-h-[calc(62svh+24px)] pt-16 sm:min-h-[calc(62svh+80px)] sm:pt-[120px] pb-[calc(28svh-var(--frame-foot)-var(--frame-nav)+48px)]"
      >
        <ContactSection />
      </div>
      <div className="middle-paper-theme sky-paper pb-[var(--frame-nav)]">
        <FrameRule />
        <div className="frame-column flex h-[var(--frame-foot)] items-center text-[13px] text-[var(--sky-muted)]">
          © {new Date().getFullYear()} {site.name}
        </div>
      </div>
    </footer>
  );
}
