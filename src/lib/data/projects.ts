export type ProjectCategory =
  | "machine-learning"
  | "kubernetes"
  | "full-stack"
  | "geospatial";

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectMediaAsset {
  type: "video" | "gif" | "image";
  src: string;
  poster?: string;
}

export interface ProjectSections {
  overview: string;
  highlights: string[];
  idea: string;
  problem: string;
  thoughtProcess: string;
  architecture: string[];
  results: string;
  limitations: string;
}

export interface Project {
  id: string;
  slug: string;
  index: string;
  title: string;
  tagline: string;
  /** One line for project cards — keep it short */
  hook: string;
  /** Shown as "01 | LABEL" on cards */
  cardLabel: string;
  description: string;
  categories: string[];
  categoryType: ProjectCategory;
  metrics?: ProjectMetric[];
  status: "published" | "coming-soon";
  readTime?: string;
  github?: string;
  event?: string;
  terminalCommand?: string;
  /** Drop files in public/projects/ — see public/projects/README.md */
  media?: ProjectMediaAsset;
  sections: ProjectSections;
}

export const projects: Project[] = [
  {
    id: "2",
    slug: "search-reranker",
    index: "01",
    title: "Search Re-Ranker",
    tagline: "Ecommerce search that weighs trust, not just relevance.",
    hook: "Ranking that weighs trust alongside relevance — down to the browser.",
    cardLabel: "ML · FULL STACK",
    description:
      "What if search optimized for user trust, not just clicks and ads? An end-to-end pipeline with learning-to-rank, live review trust scoring, FastAPI backend, React dashboard, and a Chrome extension that reorders Amazon results with ranking insights.",
    categories: ["Learning-to-Rank", "FastAPI", "React", "Chrome Extension"],
    categoryType: "full-stack",
    metrics: [
      { value: "3", label: "Ranking modes (relevance / trust / balanced)" },
      { value: "E2E", label: "Model → API → UI → browser extension" },
    ],
    status: "published",
    readTime: "7 min",
    github: "https://github.com/AthulRm18/search-reranker",
    terminalCommand: "uvicorn api.main:app --reload",
    sections: {
      overview:
        "Search Re-Ranker explores a question I find very interesting: what would ecommerce search look like if it optimized more for user trust instead of just clicks, ads, and platform priorities? I built an end-to-end pipeline that combines a learning-to-rank model, trust scoring from live review signals, and a re-ranking layer that balances relevance, trust, and sponsored-result penalties.",
      highlights: [
        "Learning-to-rank model with explicit trust and sponsored penalties",
        "FastAPI backend + React dashboard for ranking modes and tradeoffs",
        "Chrome extension reorders Amazon search results with overlay insights",
        "Multiple ranking modes instead of one \u201cperfect\u201d formula",
        "Pushed beyond \u201ctrain a model and report accuracy\u201d into product thinking",
      ],
      idea:
        "Marketplace search often looks good enough on the surface but is not always aligned with what a user actually wants. A result can be technically relevant while still being misleading, over-sponsored, or backed by suspicious review behavior. I wanted to ask: not just \u201cdoes this match?\u201d but \u201cshould this rank highly for the user?\u201d",
      problem:
        "Most search systems retrieve relevant products, but relevance alone does not always produce the best experience. Low-trust listings, heavy sponsorship, and weak review patterns can still rank highly. This project tries to improve quality by combining relevance with trust-aware signals.",
      thoughtProcess:
        "I approached ranking as a multi-objective challenge. Relevance still matters, but it should not dominate everything else. I built modes where tradeoffs between relevance, trust, and fairness can be controlled and exposed \u2014 ranking as a product decision, not just an ML task.",
      architecture: [
        "Learning-to-rank model for base relevance scoring",
        "Trust heuristics from live review signals",
        "Re-ranking layer with sponsored-result penalties",
        "FastAPI backend serving ranking endpoints",
        "React dashboard for mode selection and transparency",
        "Chrome extension for in-browser Amazon result reordering",
      ],
      results:
        "The system works well as a prototype that demonstrates end-to-end ML product thinking \u2014 from model to API to frontend to a real user workflow in the browser.",
      limitations:
        "Live trust scoring is still heuristic, not a definitive fake-review detector. Browser scraping can break when site structure changes. The full data pipeline is heavier than what is bundled in the repository. Ranking systems are iterative \u2014 shaped by tradeoffs, data quality, and changing interfaces.",
    },
  },
  {
    id: "1",
    slug: "cortex",
    index: "02",
    title: "CorteX",
    tagline: "Self-healing Kubernetes when chaos hits your cluster.",
    hook: "Chaos in, recovery out \u2014 roughly fifteen seconds later.",
    cardLabel: "HACKATHON · KUBERNETES",
    description:
      "Built in 36 hours at Tech Solstice with my teammates \u2014 an end-to-end platform that injects real faults, detects anomalies with Isolation Forest, and triggers self-healing through a custom Kubernetes operator. Recovery in ~15 seconds, zero human intervention.",
    categories: [
      "Kubernetes",
      "Chaos Engineering",
      "Isolation Forest",
      "Prometheus",
    ],
    categoryType: "kubernetes",
    metrics: [
      { value: "~15s", label: "Autonomous recovery time" },
      { value: "36h", label: "Built at Tech Solstice" },
    ],
    status: "published",
    readTime: "6 min",
    github:
      "https://github.com/Floccinauci-nihilipilification/Self_healing_optimizer",
    event: "Tech Solstice \u00b7 36-hour hackathon",
    terminalCommand: "kubectl apply -f chaos/inject-fault.yaml",
    sections: {
      overview:
        "CorteX was our attempt to make distributed systems more resilient under failure. We designed an end-to-end platform that injects real faults into a Kubernetes-based microservice application, monitors live telemetry with Prometheus, uses an Isolation Forest model to detect anomalies, and triggers self-healing actions through a custom Kubernetes operator. The entire loop is visualized through a live SRE dashboard.",
      highlights: [
        "Closed the loop between fault injection, anomaly detection, and automated recovery",
        "Custom Kubernetes operator for self-healing actions",
        "Live SRE dashboard with Prometheus telemetry",
        "Isolation Forest ML model for anomaly detection on synthetic telemetry",
        "Built collaboratively under a 36-hour hackathon deadline",
      ],
      idea:
        "Modern systems are good at showing failures, but not always good at responding fast enough. We wanted to move beyond passive monitoring and actually close the loop between detection and recovery \u2014 simulating incidents and recovering from them in a controlled environment.",
      problem:
        "Distributed microservices fail in complex ways. Traditional monitoring alerts humans, but response time still depends on manual intervention. We asked: can we detect abnormal behavior and heal the system automatically before an incident escalates?",
      thoughtProcess:
        "We combined chaos engineering, machine learning, Kubernetes automation, and real-time visualization into one workflow. Instead of building disconnected components, we focused on making them work together as one resilient loop \u2014 fault \u2192 telemetry \u2192 anomaly score \u2192 operator action \u2192 dashboard feedback.",
      architecture: [
        "Kubernetes microservice demo app as the fault target",
        "Chaos injection layer for controlled, real failures",
        "Prometheus for live metrics and telemetry collection",
        "Isolation Forest model trained on synthetic telemetry for anomaly detection",
        "Custom Kubernetes operator to execute self-healing actions",
        "SRE dashboard for real-time visualization of the full recovery loop",
      ],
      results:
        "The system achieved roughly 15-second recovery times with zero human intervention in our demo environment. CorteX reflects strong collaboration, ambitious systems thinking, and the ability to turn a complex idea into a working product under tight time constraints.",
      limitations:
        "The ML model was trained on synthetic telemetry. Healing decisions were partly heuristic. The system was designed around a demo environment rather than production-scale infrastructure \u2014 but even with those tradeoffs, it shows how we think about resilient, autonomous systems.",
    },
  },
  {
    id: "3",
    slug: "surge-engine",
    index: "03",
    title: "Surge Engine",
    tagline: "Forecast city demand before the surge shows up.",
    hook: "Hex-grid forecasts for where demand moves next.",
    cardLabel: "GEOSPATIAL · FORECASTING",
    description:
      "Inspired by how Uber and Swiggy anticipate demand before peaks \u2014 H3 hexagonal indexing, time-series forecasting, and geospatial visualization to predict surge hotspots and guide drivers before congestion forms.",
    categories: ["H3 Geospatial", "Forecasting", "Python", "Visualization"],
    categoryType: "geospatial",
    metrics: [
      { value: "H3", label: "Hexagonal spatial indexing" },
      { value: "Proactive", label: "Demand before peaks, not after" },
    ],
    status: "published",
    readTime: "6 min",
    github: "https://github.com/AthulRm18/surge-engine",
    terminalCommand: "python forecast.py --city grid --horizon 15m",
    sections: {
      overview:
        "The Surge Demand Intelligence Engine models city demand spatially and temporally using H3 hexagonal indexing, time-series forecasting logic, and geospatial visualization. Instead of treating the city as a flat map, I structured it as a dynamic grid to predict where demand is likely to surge \u2014 and translate that into location-based movement guidance for drivers.",
      highlights: [
        "H3 hex grid for spatial demand representation",
        "Causal pipeline design to avoid future information leakage",
        "Probabilistic forecasting instead of false point certainty",
        "Geospatial visualization from raw data to actionable hotspots",
        "Shift from analytics dashboard to operational decision support",
      ],
      idea:
        "Modern mobility and delivery platforms are prediction systems disguised as consumer apps. They constantly ask: where will demand emerge next? I wanted to build my own version of that intelligence layer.",
      problem:
        "Most systems react once congestion or shortage is already visible. When drivers are positioned badly, customers wait longer and pricing spikes only after the system is under stress. This project tries to make demand handling proactive.",
      thoughtProcess:
        "I treated the city as a living spatial system. H3 indexing gave cleaner geographic units than arbitrary zones. The hard part was temporal: representing moving demand without leaking future information. I focused on a causal pipeline so predictions reflect a realistic deployment scenario.",
      architecture: [
        "H3 hexagonal indexing for spatial demand units",
        "Time-series forecasting with probabilistic outputs",
        "Causal feature pipeline (no future leakage)",
        "Geospatial visualization layer for hotspot mapping",
        "Decision layer: where should a driver go in the next few minutes?",
      ],
      results:
        "A research prototype that combines forecasting, geospatial reasoning, and product-oriented thinking \u2014 moving from \u201chere is a prediction\u201d to \u201chere is where you should go.\u201d",
      limitations:
        "Urban demand is sensitive to weather, events, road conditions, and behavioral shifts \u2014 simulated or incomplete inputs limit accuracy. There is also a gap between a research prototype and a production dispatch system, especially around live data ingestion and operational integration.",
    },
  },
  {
    id: "4",
    slug: "harmonix",
    index: "04",
    title: "Harmonix",
    tagline: "Predictive engine diagnostics and powertrain fault optimization.",
    hook: "Multivariable DSP & AI ensemble catching engine faults before failure.",
    cardLabel: "AI · SIGNAL PROCESSING",
    description:
      "Built for the Honeywell Technologies industrial assessment — an end-to-end predictive engine diagnostics platform capturing high-frequency vibration, acoustic, and ignition coil telemetry, extracting FFT/STFT/Hilbert DSP signatures, diagnosing faults via SVM, CNN, ANN & Isolation Forest, forecasting Remaining Useful Life, and optimizing calibration with NSGA-II.",
    categories: ["FastAPI", "PyTorch", "Signal Processing", "NSGA-II"],
    categoryType: "machine-learning",
    metrics: [
      { value: "99.2%", label: "Fault diagnosis accuracy (SVM)" },
      { value: "<50ms", label: "Edge ECU inference latency" },
    ],
    status: "published",
    readTime: "7 min",
    github: "https://github.com/AthulRm18/Harmonix",
    event: "Honeywell Technologies · Industrial Assessment",
    terminalCommand: "uvicorn app.main:app --host 0.0.0.0 --port 8000",
    sections: {
      overview:
        "Modern automotive diagnostics react too late: a vague OBD-II code like P0300 only surfaces after component wear has started. Harmonix senses micro-vibrations (up to 25.6 kHz), ignition coil pulses, and CAN-bus telemetry, transforming noisy sensor streams into FFT/STFT/Hilbert frequency fingerprints, multi-model AI fault diagnoses, Remaining Useful Life (RUL) forecasts, and NSGA-II calibration tuning.",
      highlights: [
        "High-frequency DSP pipeline: FFT, STFT spectrograms, Hilbert envelope & order tracking",
        "Ensemble classifiers achieving 99.2% (SVM), 96.3% (CNN), and 94.4% (ANN) accuracy + Isolation Forest anomaly detection",
        "7-screen diagnostic suite covering Replay Lab, Sensor Correlation Heatmap, RUL Prognosis & Sweet Spot Optimizer",
        "NSGA-II multi-objective genetic optimizer balancing RPM, load, ignition advance, and air-fuel lambda",
        "Backed by 38 pytest tests across simulator physics, DSP math, API endpoints & optimizer correctness",
      ],
      idea:
        "Standard diagnostics tell a mechanic something failed after the check-engine light turns on, with zero clue how many miles remain or which root cause triggered it. Harmonix turns raw powertrain telemetry into early warning signatures, cylinder-level attribution, and actionable tuning recommendations.",
      problem:
        "A single generic OBD-II trouble code maps to 10+ possible causes, costing workshops hours of blind part swaps and exposing fleets to unplanned breakdowns. Physics-grounded feature extraction plus ensemble classifiers pinpoint fault type and severity weeks ahead.",
      thoughtProcess:
        "Instead of feeding raw sensor waveforms straight into an opaque black-box model, we engineered domain DSP transforms (FFT, STFT, Hilbert envelope, crankshaft order tracking) paired with SHAP & GradCAM explainability and a sensor-fault arbiter that distinguishes broken sensors from mechanical wear.",
      architecture: [
        "4-cylinder Wiebe combustion simulator & CAN-bus / OBD-II ingestion (13 scenarios, 1,434 windows)",
        "SciPy & NumPy DSP pipeline extracting spectral & envelope signatures",
        "Scikit-learn (SVM, Isolation Forest) + PyTorch (CNN, ANN) ensemble with Softmax probabilities & SHAP explainability",
        "Health Index (1.0 → 0.0) & RUL countdown with 95% confidence bounds",
        "NSGA-II Pareto optimizer computing optimal calibration curves",
        "FastAPI + SQLAlchemy/TimescaleDB backend with React 18, Zustand, TanStack Query & ECharts frontend",
      ],
      results:
        "Delivered a complete 4-service Dockerized diagnostics platform reaching 99.2% SVM / 96.3% CNN / 94.4% ANN validation accuracy with <50ms edge inference budgets (~100-byte diagnostic telemetry payloads) and 38 passing automated tests.",
      limitations:
        "Core multi-fault training relies on our physics-informed engine simulator calibrated against OBD-II, EPA WLTP, NASA C-MAPSS, and CWRU Bearing benchmarks; production vehicle deployment requires hardware-in-the-loop calibration against specific OEM ECUs.",
    },
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export const CASE_STUDY_SECTIONS = [
  "Overview",
  "Highlights",
  "Context",
  "Architecture",
  "Results",
] as const;

export type CaseStudySectionId = (typeof CASE_STUDY_SECTIONS)[number];
