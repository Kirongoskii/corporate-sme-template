export type HubId =
  | "nairobi"
  | "mombasa"
  | "kigali"
  | "kampala"
  | "dar"
  | "addis";

export interface RegionalHub {
  id: HubId;
  name: string;
  country: string;
  role: string;
  focus: string;
  activeClients: number;
  corridorMetric: string;
  leadPartner: string;
  lat: number;
  lng: number;
  isHq?: boolean;
}

export const REGIONAL_HUBS: RegionalHub[] = [
  {
    id: "nairobi",
    name: "Nairobi HQ",
    country: "Kenya",
    role: "Advisory & Operations Hub",
    focus: "KRA Tax Architecture, Board Strategy & AI Workflow Transformation",
    activeClients: 42,
    corridorMetric: "Delta Corner, Westlands · Central Command",
    leadPartner: "Grace Muthoni, CFA",
    lat: -1.2921,
    lng: 36.8219,
    isHq: true,
  },
  {
    id: "mombasa",
    name: "Mombasa",
    country: "Kenya",
    role: "Maritime & Supply Chain",
    focus: "Port Customs Clearance, Cold-Chain Telemetry & Freight Unit Economics",
    activeClients: 14,
    corridorMetric: "Northern Corridor · 18% avg dwell reduction",
    leadPartner: "Peter Njoroge, MBA",
    lat: -4.0435,
    lng: 39.6682,
  },
  {
    id: "kigali",
    name: "Kigali",
    country: "Rwanda",
    role: "Cross-Border Expansion",
    focus: "EAC Subsidiary Structuring, RDB Licensing & Regional Treasury",
    activeClients: 11,
    corridorMetric: "48-hr EAC entity readiness protocol",
    leadPartner: "Dr. Faith Wambui",
    lat: -1.9441,
    lng: 30.0619,
  },
  {
    id: "kampala",
    name: "Kampala",
    country: "Uganda",
    role: "Manufacturing & Tax",
    focus: "URA Transfer Pricing, Rules-of-Origin & Distributor Compliance",
    activeClients: 16,
    corridorMetric: "KSh 140M+ regional tariff savings modeled",
    leadPartner: "Grace Muthoni, CFA",
    lat: 0.3476,
    lng: 32.5825,
  },
  {
    id: "dar",
    name: "Dar es Salaam",
    country: "Tanzania",
    role: "Trade Compliance",
    focus: "TRA Customs Advisory, Central Corridor Logistics & JV Governance",
    activeClients: 9,
    corridorMetric: "Central Corridor · 6 active export mandates",
    leadPartner: "Peter Njoroge, MBA",
    lat: -6.7924,
    lng: 39.2083,
  },
  {
    id: "addis",
    name: "Addis Ababa",
    country: "Ethiopia",
    role: "Market Entry",
    focus: "FX Liberalization Strategy, Telecom/FinTech Entry & Regulatory Filing",
    activeClients: 7,
    corridorMetric: "Horn of Africa · 2026 Market Entry Desk",
    leadPartner: "Dr. Faith Wambui",
    lat: 9.032,
    lng: 38.7469,
  },
];

export interface PracticeArea {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  deliverables: string[];
  typicalDuration: string;
  startingKsh: string;
  baseKsh: number;
}

export const PRACTICE_AREAS: PracticeArea[] = [
  {
    id: "strategy",
    number: "01",
    title: "Corporate Strategy & EAC Expansion",
    shortTitle: "Corporate Strategy & EAC",
    summary:
      "Board-level market entry, subsidiary structuring, and commercial operating models for East African groups scaling across Kenya, Uganda, Rwanda, Tanzania, and Ethiopia.",
    deliverables: [
      "3-year EAC market entry & unit economics blueprint",
      "Cross-border subsidiary governance & JV structuring",
      "Executive KPI cadence & quarterly board reporting pack",
    ],
    typicalDuration: "6–10 weeks",
    startingKsh: "From KSh 650,000",
    baseKsh: 750000,
  },
  {
    id: "tax",
    number: "02",
    title: "KRA Tax & Regulatory Compliance",
    shortTitle: "KRA Tax & Regulatory",
    summary:
      "Defensible tax architecture, eTIMS/ERP reconciliation, transfer pricing documentation, and CBK/CMA/KEBS regulatory filings engineered to eliminate audit friction.",
    deliverables: [
      "Multi-entity KRA eTIMS & VAT credit recovery audit",
      "EAC Rules-of-Origin & transfer pricing policy manual",
      "CBK, CMA, or sector regulator submission dossier",
    ],
    typicalDuration: "4–8 weeks",
    startingKsh: "From KSh 480,000",
    baseKsh: 550000,
  },
  {
    id: "digital",
    number: "03",
    title: "Digital & AI Workflow Transformation",
    shortTitle: "Digital & AI Workflows",
    summary:
      "Practical operational automation for Kenyan SMEs: ERP-to-M-Pesa reconciliation, AI client intake agents, n8n workflow orchestration, and live executive dashboards.",
    deliverables: [
      "End-to-end process audit & automation architecture",
      "Production AI assistant & n8n operational workflows",
      "Live Supabase/ERP executive reporting & team training",
    ],
    typicalDuration: "4–7 weeks",
    startingKsh: "From KSh 520,000",
    baseKsh: 620000,
  },
  {
    id: "supply-chain",
    number: "04",
    title: "Supply Chain & Capital Advisory",
    shortTitle: "Supply Chain & Capital",
    summary:
      "DFI-grade financial modeling, working capital restructuring, and Mombasa–Nairobi–Kampala cold-chain and freight margin optimization for industrial enterprises.",
    deliverables: [
      "Integrated 5-year KSh/USD financial & FX stress model",
      "DFI & commercial bank investment committee data room",
      "Corridor fleet utilization & warehouse margin redesign",
    ],
    typicalDuration: "6–12 weeks",
    startingKsh: "From KSh 780,000",
    baseKsh: 880000,
  },
];

export interface CaseStudy {
  id: string;
  code: string;
  client: string;
  sector: string;
  corridor: string;
  headline: string;
  impactMetric: string;
  impactLabel: string;
  timeline: string;
  image: string;
  imageAlt: string;
  challenge: string;
  intervention: string[];
  outcomes: { label: string; value: string }[];
  quote: string;
  quoteAuthor: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "rift-valley-agro",
    code: "MANDATE 01",
    client: "Rift Valley Agro-Processing Group",
    sector: "Agribusiness & Export Manufacturing",
    corridor: "Nakuru → Kampala → Kigali",
    headline: "Recovered KSh 14.2M in stalled VAT credits and automated multi-plant eTIMS billing.",
    impactMetric: "KSh 14.2M",
    impactLabel: "Verified VAT Recovery",
    timeline: "7 Weeks",
    image: "/images/advisory-table.webp",
    imageAlt: "Meridian East Africa advisors reviewing financial charts and site plans at an oak table",
    challenge:
      "Rapid export growth across two Rift Valley processing plants created manual eTIMS invoice discrepancies, delaying KRA VAT refunds by 9 months and tying up critical working capital.",
    intervention: [
      "Conducted a forensic 18-month KRA eTIMS and supplier ledger reconciliation across 4,800+ invoices.",
      "Deployed automated ERP-to-eTIMS validation webhooks and EAC Rules-of-Origin documentation templates.",
      "Structured a clean transfer-pricing schedule for their Uganda and Rwanda distribution subsidiaries.",
    ],
    outcomes: [
      { label: "Verified VAT Recovery", value: "KSh 14.2M" },
      { label: "Invoice Reconciliation Time", value: "-84%" },
      { label: "EAC Export Clearance", value: "Under 6 hrs" },
    ],
    quote:
      "Meridian brought audit-room precision without Big-Four bureaucracy. Our working capital position transformed within one quarter.",
    quoteAuthor: "Chief Financial Officer, Rift Valley Agro-Processing",
  },
  {
    id: "mombasa-cold-chain",
    code: "MANDATE 02",
    client: "Mombasa Cold-Chain Logistics",
    sector: "Industrial Logistics & Solar Infrastructure",
    corridor: "Mombasa → Mariakani → Nairobi",
    headline: "Structured a USD 3.8M DFI expansion facility and lifted cold-room utilization to 89%.",
    impactMetric: "USD 3.8M",
    impactLabel: "Capital Facility Closed",
    timeline: "10 Weeks",
    image: "/images/corridor-logistics.webp",
    imageAlt: "Solar-powered East African cold-chain logistics facility at golden hour",
    challenge:
      "A high-growth coastal cold-chain operator needed expansion debt for solar-backed warehousing in Mariakani, but lacked an integrated FX-hedged model and lender-grade telemetry reporting.",
    intervention: [
      "Built a 5-year USD/KSh integrated financial model stress-tested against CBK exchange rate scenarios.",
      "Audited route-level diesel, solar offset, and cold-room dwell metrics to reprice anchor shipper contracts.",
      "Assembled the complete DFI investment committee data room and led lender term-sheet negotiations.",
    ],
    outcomes: [
      { label: "DFI Facility Structured", value: "USD 3.8M" },
      { label: "Facility Utilization", value: "64% → 89%" },
      { label: "Energy Cost / Pallet", value: "-31%" },
    ],
    quote:
      "Their financial model stood up to every single question from our European DFI credit committee on the first pass.",
    quoteAuthor: "Managing Director, Mombasa Cold-Chain Logistics",
  },
  {
    id: "kilimani-fintech",
    code: "MANDATE 03",
    client: "Kilimani FinTech Group",
    sector: "Regulated SME Credit & Payments",
    corridor: "Nairobi HQ · Kenya Nationwide",
    headline: "Compressed SME credit underwriting from 48 hours to 19 minutes with CBK-ready AI workflows.",
    impactMetric: "19 min",
    impactLabel: "Credit Turnaround SLA",
    timeline: "6 Weeks",
    image: "/images/executive-lounge.webp",
    imageAlt: "Minimalist Nairobi partner office with travertine stone table and woven Kenyan artwork",
    challenge:
      "Manual M-Pesa statement checks and fragmented KYC spreadsheets capped monthly loan disbursements while creating compliance exposure ahead of CBK Digital Credit Providers review.",
    intervention: [
      "Completed a full CBK regulatory gap assessment and standardized credit committee audit trails.",
      "Engineered automated n8n + AI underwriting triage pipelines parsing SME bank and M-Pesa cashflows.",
      "Launched a live executive SLA dashboard and trained a 14-person credit operations team.",
    ],
    outcomes: [
      { label: "Underwriting Turnaround", value: "48h → 19m" },
      { label: "Monthly Loan Throughput", value: "3.4×" },
      { label: "CBK Audit Findings", value: "Zero Critical" },
    ],
    quote:
      "We doubled our SME loan book without adding a single back-office headcount—and passed our regulatory review cleanly.",
    quoteAuthor: "Chief Operating Officer, Kilimani FinTech Group",
  },
];

export type TeamSize = "10–50" | "50–250" | "250+";
export type UrgencyLevel = "standard" | "accelerated" | "urgent";

export interface ScopeEstimate {
  practiceTitle: string;
  minKsh: number;
  maxKsh: number;
  minUsd: number;
  maxUsd: number;
  estimatedAnnualRoiKsh: number;
  retainerMonthlyKsh: number;
  durationLabel: string;
  budgetTierLabel: string;
  deliverables: string[];
}

const USD_RATE = 129;

export function calculateScopeEstimate(params: {
  practiceId: string;
  teamSize: TeamSize;
  urgency: UrgencyLevel;
  includeAiRetainer: boolean;
}): ScopeEstimate {
  const practice =
    PRACTICE_AREAS.find((p) => p.id === params.practiceId) || PRACTICE_AREAS[0];

  const sizeMultiplier =
    params.teamSize === "10–50" ? 1 : params.teamSize === "50–250" ? 1.45 : 2.1;

  const urgencyMultiplier =
    params.urgency === "standard"
      ? 1
      : params.urgency === "accelerated"
        ? 1.2
        : 1.38;

  const rawMin = Math.round((practice.baseKsh * sizeMultiplier * urgencyMultiplier) / 10000) * 10000;
  const rawMax = Math.round((rawMin * 1.28) / 10000) * 10000;

  const retainerMonthlyKsh = params.includeAiRetainer
    ? params.teamSize === "10–50"
      ? 85000
      : params.teamSize === "50–250"
        ? 145000
        : 240000
    : 0;

  const roiMultiplier = params.includeAiRetainer ? 4.4 : 3.2;
  const estimatedAnnualRoiKsh =
    Math.round(((rawMin + rawMax) / 2 * roiMultiplier) / 50000) * 50000;

  const durationLabel =
    params.urgency === "standard"
      ? practice.typicalDuration
      : params.urgency === "accelerated"
        ? "4–6 weeks (Dedicated Partner Pod)"
        : "2–3 weeks (Executive Rapid Sprint)";

  const budgetTierLabel =
    rawMax <= 750000
      ? "KSh 450,000 – 750,000"
      : rawMax <= 1500000
        ? "KSh 750,000 – 1,500,000"
        : "KSh 1,500,000+";

  const deliverables = [
    ...practice.deliverables,
    ...(params.includeAiRetainer
      ? ["24/7 AI Client & Operations Assistant + n8n Workflow Retainer"]
      : []),
  ];

  return {
    practiceTitle: practice.title,
    minKsh: rawMin,
    maxKsh: rawMax,
    minUsd: Math.round(rawMin / USD_RATE / 100) * 100,
    maxUsd: Math.round(rawMax / USD_RATE / 100) * 100,
    estimatedAnnualRoiKsh,
    retainerMonthlyKsh,
    durationLabel,
    budgetTierLabel,
    deliverables,
  };
}

export function formatKsh(amount: number): string {
  return `KSh ${amount.toLocaleString("en-KE")}`;
}

export const NAIROBI_SLOTS = [
  "9:00 AM EAT",
  "11:00 AM EAT",
  "2:00 PM EAT",
  "4:00 PM EAT",
] as const;

export const BUDGET_TIERS = [
  "KSh 450,000 – 750,000",
  "KSh 750,000 – 1,500,000",
  "KSh 1,500,000+",
] as const;

export const LEAD_STAGES = [
  "New",
  "Discovery",
  "Proposal Sent",
  "Active Client",
  "Closed",
] as const;

export type LeadStage = (typeof LEAD_STAGES)[number];

export interface CorporateLead {
  id: string;
  ref_code: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  practice_area: string;
  company_size: string;
  budget_tier: string;
  preferred_date: string;
  preferred_slot: string;
  estimated_ksh: number;
  brief: string;
  stage: LeadStage;
  created_at: string;
}

export interface ProjectDeliverable {
  id: string;
  title: string;
  status: "completed" | "in_progress" | "pending";
  due: string;
}

export interface ProjectMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  at: string;
}

export interface CorporateProject {
  id: string;
  code: string;
  client_name: string;
  engagement_title: string;
  practice_area: string;
  lead_partner: string;
  status: string;
  progress_pct: number;
  next_milestone: string;
  next_milestone_date: string;
  deliverables: ProjectDeliverable[];
  messages: ProjectMessage[];
  created_at: string;
}
