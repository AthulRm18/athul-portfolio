import { achievements } from "@/lib/data/achievements";
import { recentProjects } from "@/lib/data/projects";
import { site } from "@/lib/data/site";

// Built once at deploy time from the same data the pages use
export const dynamic = "force-static";

export function GET() {
  const projects = recentProjects.map((p) => {
    const code = p.github ? ` Code: ${p.github}` : "";
    return `- [${p.title}](${site.url}/work/${p.slug}): ${p.hook}${code}`;
  });
  const awards = achievements.map(
    (a) => `- ${a.placement}, ${a.event} (${a.year}): ${a.description} Code: ${a.repoUrl}`
  );

  const text = [
    `# ${site.name}`,
    `> ${site.about}`,
    site.now,
    `Website: ${site.url}`,
    "## Projects",
    projects.join("\n"),
    "## Achievements",
    awards.join("\n"),
    "## Contact",
    [
      `- Email: ${site.email}`,
      `- LinkedIn: ${site.linkedin}`,
      `- GitHub: ${site.github}`,
    ].join("\n"),
  ].join("\n\n");

  return new Response(`${text}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
