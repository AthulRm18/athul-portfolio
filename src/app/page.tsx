import { WorkSection } from "@/components/work/WorkSection";
import { AboutSection } from "@/components/about/AboutSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { AchievementsSection } from "@/components/achievements/AchievementsSection";
import { PageTransition } from "@/components/layout/PageTransition";
import { NatureShell } from "@/components/nature/NatureShell";
import { PondFooter } from "@/components/nature/PondFooter";

export default function HomePage() {
  return (
    <PageTransition>
      <NatureShell>
        <main>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8">
            <AboutSection />
            <div className="middle-paper-theme">
              <WorkSection />
              <SkillsSection />
              <AchievementsSection />
            </div>
          </div>
        </main>
        <PondFooter />
      </NatureShell>
    </PageTransition>
  );
}
