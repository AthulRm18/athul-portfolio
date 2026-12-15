export interface Achievement {
  placement: string;
  event: string;
  year: string;
  description: string;
  repoUrl: string;
  repoLabel: string;
  isFirstPlace?: boolean;
}

export const achievements: Achievement[] = [
  {
    placement: "1st Place",
    event: "Google Cloud Code for Communities, Edition 2",
    year: "2026",
    description:
      "Built AirGrid (Team Infinite Loops), hyperlocal pollution intelligence fusing citizen reports, satellite aerosol anomalies, and ground sensors.",
    repoUrl: "https://github.com/AthulRm18/airgrid",
    repoLabel: "AirGrid",
    isFirstPlace: true,
  },
  {
    placement: "Finalist",
    event: "Honeywell Technologies Hackathon",
    year: "2026",
    description:
      "Built Harmonix for predictive engine diagnostics and powertrain fault optimization using multivariable sensor data.",
    repoUrl: "https://github.com/AthulRm18/Harmonix",
    repoLabel: "Harmonix",
  },
  {
    placement: "Finalist",
    event: "TechSolstice Hackathon, MAHE Bengaluru",
    year: "2025",
    description:
      "Built CorteX, an autonomous Kubernetes chaos engineering and self-healing platform with sub-15s ML recovery.",
    repoUrl:
      "https://github.com/Floccinauci-nihilipilification/Self_healing_optimizer",
    repoLabel: "CorteX",
  },
];
