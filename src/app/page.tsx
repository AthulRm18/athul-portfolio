import { WorkSection } from "@/components/work/WorkSection";
import { AboutSection } from "@/components/about/AboutSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { AchievementsSection } from "@/components/achievements/AchievementsSection";
import { PageTransition } from "@/components/layout/PageTransition";
import { FrameRails, FrameRule } from "@/components/layout/PageFrame";
import { NatureShell } from "@/components/nature/NatureShell";
import { PondFooter } from "@/components/nature/PondFooter";
import { site } from "@/lib/data/site";

/** Tells search engines and AI agents who this site belongs to */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  description: site.about,
  sameAs: [site.github, site.linkedin],
};

export default function HomePage() {
  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <NatureShell>
        <FrameRails />
        <main className="pt-[var(--frame-header)]">
          {/* Open window onto the fixed sky, bounded by the rails and rules */}
          <div data-hero-sky className="frame-column">
            <AboutSection />
          </div>
          <div className="middle-paper-theme sky-paper">
            <FrameRule />
            <div className="frame-column">
              <WorkSection />
            </div>
            <FrameRule />
            <div className="frame-column">
              <SkillsSection />
            </div>
            <FrameRule />
            <div className="frame-column">
              <AchievementsSection />
            </div>
            <FrameRule />
          </div>
        </main>
        <PondFooter />
      </NatureShell>
    </PageTransition>
  );
}
