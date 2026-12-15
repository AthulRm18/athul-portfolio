/** Site-wide links — update here when contact info changes */
export const site = {
  /** Live address, used in the Person block and /llms.txt */
  url: "https://athul-portfolio-one.vercel.app",
  name: "Athul R Mohan",
  /** Same words as the intro in AboutSection.tsx, so change both together */
  about:
    "I work across AI, machine learning and deep learning, and I learn by shipping projects end to end, from the model to the interface people actually use.",
  now: "Right now I'm deep in LLM agents and evals: building agents that plan and use tools reliably, and measuring whether they actually do what they're supposed to.",
  email: "athulrm518@gmail.com",
  github: "https://github.com/AthulRm18",
  linkedin: "https://www.linkedin.com/in/athul-r-mohan-1abb87368",
} as const;

/** Opens Gmail compose in the browser */
export function gmailComposeUrl(to: string = site.email): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`;
}
