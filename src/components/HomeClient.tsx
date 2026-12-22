"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Phone,
  Mail,
  X,
  FileText,
  Sparkles,
  CheckCircle2,
  Building2,
  MessageSquare,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import AiAdvisor from "@/components/AiAdvisor";
import {
  REGIONAL_HUBS,
  PRACTICE_AREAS,
  CASE_STUDIES,
  NAIROBI_SLOTS,
  BUDGET_TIERS,
  calculateScopeEstimate,
  formatKsh,
  type HubId,
  type TeamSize,
  type UrgencyLevel,
  type CaseStudy,
} from "@/lib/meridian-data";

const EastAfricaNetwork3D = dynamic(
  () => import("@/components/EastAfricaNetwork3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] flex-col items-center justify-center border border-white/10 bg-[#0B1411]/60 font-tabular text-[11px] tracking-[0.16em] text-[#C9A465] uppercase">
        Initializing EAC 3D Corridor…
      </div>
    ),
  }
);

const CASE_METRIC_BARS: Record<string, { label: string; value: string; pct: number }[]> = {
  "rift-valley-agro": [
    { label: "VAT Credit Recovery Rate", value: "KSh 14.2M", pct: 94 },
    { label: "Reconciliation Speed Gain", value: "-84%", pct: 84 },
    { label: "EAC Export Clearance SLA", value: "< 6 hrs", pct: 91 },
  ],
  "mombasa-cold-chain": [
    { label: "Cold-Room Utilization Lift", value: "64% → 89%", pct: 89 },
    { label: "Energy Cost Reduction / Pallet", value: "-31%", pct: 76 },
  ],
  "kilimani-fintech": [
    { label: "Underwriting Speed Compression", value: "48h → 19m", pct: 96 },
    { label: "Monthly Loan Throughput", value: "3.4×", pct: 85 },
  ],
};

export default function HomeClient() {
  const [activeHubId, setActiveHubId] = useState<HubId>("nairobi");
  const [activePracticeId, setActivePracticeId] = useState<string>(PRACTICE_AREAS[0].id);
  const [activeBrief, setActiveBrief] = useState<CaseStudy | null>(null);

  React.useEffect(() => {
    if (!activeBrief) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveBrief(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeBrief]);

  // Scope Estimator state
  const [estPracticeId, setEstPracticeId] = useState<string>("tax");
  const [estTeamSize, setEstTeamSize] = useState<TeamSize>("50–250");
  const [estUrgency, setEstUrgency] = useState<UrgencyLevel>("standard");
  const [estAiRetainer, setEstAiRetainer] = useState<boolean>(true);

  const estimate = calculateScopeEstimate({
    practiceId: estPracticeId,
    teamSize: estTeamSize,
    urgency: estUrgency,
    includeAiRetainer: estAiRetainer,
  });

  const activePractice =
    PRACTICE_AREAS.find((p) => p.id === activePracticeId) ?? PRACTICE_AREAS[0];

  // Consultation Scheduler state
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [practiceArea, setPracticeArea] = useState(PRACTICE_AREAS[1].title);
  const [companySize, setCompanySize] = useState<TeamSize>("50–250");
  const [budgetTier, setBudgetTier] = useState<string>(BUDGET_TIERS[1]);
  const [preferredDate, setPreferredDate] = useState("2027-01-08");
  const [preferredSlot, setPreferredSlot] = useState<string>(NAIROBI_SLOTS[1]);
  const [estimatedKsh, setEstimatedKsh] = useState<number>(0);
  const [brief, setBrief] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    ref_code: string;
    whatsappUrl: string;
    company_name: string;
    preferred_date: string;
    preferred_slot: string;
  } | null>(null);

  const sendEstimateToConsult = () => {
    setPracticeArea(estimate.practiceTitle);
    setCompanySize(estTeamSize);
    setBudgetTier(estimate.budgetTierLabel);
    setEstimatedKsh(Math.round((estimate.minKsh + estimate.maxKsh) / 2));
    setBrief(
      `Scoped via Estimator: ${estimate.practiceTitle} for ${estTeamSize} staff (${estimate.durationLabel}). Range: ${formatKsh(estimate.minKsh)} – ${formatKsh(estimate.maxKsh)}${
        estAiRetainer
          ? ` + AI Operations Retainer (${formatKsh(estimate.retainerMonthlyKsh)}/mo)`
          : ""
      }.`
    );
    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" });
  };

  const handlePrefillFromAdvisor = (practice?: string) => {
    if (practice) setPracticeArea(practice);
    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleOpenEstimator = () => {
    document.getElementById("estimator")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleOpenAdvisor = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("meridian:open-advisor"));
    }
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName,
          contact_name: contactName,
          email,
          phone,
          practice_area: practiceArea,
          company_size: companySize,
          budget_tier: budgetTier,
          preferred_date: preferredDate,
          preferred_slot: preferredSlot,
          estimated_ksh: estimatedKsh || undefined,
          brief,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit consultation request.");
      } else {
        setConfirmation({
          ref_code: data.ref_code,
          whatsappUrl: data.whatsappUrl,
          company_name: companyName,
          preferred_date: preferredDate,
          preferred_slot: preferredSlot,
        });
      }
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const leadCase = CASE_STUDIES[0];
  const secondaryCases = CASE_STUDIES.slice(1);

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0E1613]">
      <SiteHeader currentPath="/" />
      <ScrollProgressBar />

      <main>
        {/* ============================================================
            CHAPTER 1: DRAMATIC OBSIDIAN-FOREST FULL-VIEWPORT HERO
           ============================================================ */}
        <section className="bg-obsidian-grid relative overflow-hidden border-b border-white/10 text-[#F5F2EB]">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-7 xl:py-12">
            <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Left Architectural Editorial Column */}
              <div className="animate-editorial-in min-w-0 lg:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="animate-hairline-draw h-px w-8 bg-[#C9A465]" aria-hidden="true" />
                  <p className="font-tabular text-[9px] tracking-[0.16em] text-[#C9A465] uppercase sm:text-[11px] sm:tracking-[0.22em]">
                    Nairobi HQ · East African Advisory
                  </p>
                </div>

                <h1
                  className="mt-3.5 font-editorial font-normal tracking-[-0.02em] text-[#F5F2EB] lg:mt-4"
                  style={{
                    fontSize: "clamp(2.25rem, 4.9vw, 4.85rem)",
                    lineHeight: 0.98,
                  }}
                >
                  Advisory &amp; AI Operations for{" "}
                  <span className="italic text-[#C9A465]">East African</span>{" "}
                  Enterprise.
                </h1>

                <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#F5F2EB]/76 sm:text-[15px] lg:mt-4">
                  Independent partner-led KRA &amp; EAC regulatory strategy, capital
                  structuring, and automated digital workflows for high-growth
                  Kenyan groups operating across six regional trade corridors.
                </p>

                {/* High-Contrast Ivory & Brass CTAs */}
                <div className="mt-5 flex flex-wrap items-center gap-3 lg:mt-6">
                  <a
                    href="#consult"
                    className="inline-flex items-center gap-2 bg-[#F5F2EB] px-5 py-2.5 text-xs font-semibold tracking-[0.04em] text-[#0B1411] transition-colors duration-200 hover:bg-[#C9A465] sm:px-6 sm:py-3"
                  >
                    Book Discovery Call
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#estimator"
                    className="inline-flex items-center gap-2 border border-[#C9A465]/55 bg-white/[0.03] px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-[#F5F2EB] transition-colors duration-200 hover:border-[#C9A465] hover:bg-[#C9A465]/14 sm:px-6 sm:py-3"
                  >
                    Scope Estimator
                    <ArrowRight className="h-3.5 w-3.5 text-[#C9A465]" />
                  </a>
                </div>

                {/* Live East African Footprint Strip */}
                <div className="mt-6 grid grid-cols-3 gap-2.5 border-t border-white/12 pt-4 sm:gap-4 lg:mt-7 lg:max-w-lg">
                  <div className="min-w-0">
                    <p className="font-tabular text-base font-semibold tracking-tight text-[#F5F2EB] sm:text-xl">
                      6 Hubs
                    </p>
                    <p className="mt-0.5 font-tabular text-[8px] tracking-[0.1em] text-[#C9A465] uppercase sm:text-[10px] sm:tracking-[0.14em]">
                      Regional Hubs
                    </p>
                  </div>
                  <div className="min-w-0 border-l border-white/12 pl-2.5 sm:pl-4">
                    <p className="font-tabular text-base font-semibold tracking-tight text-[#F5F2EB] sm:text-xl">
                      KSh 14B+
                    </p>
                    <p className="mt-0.5 font-tabular text-[8px] tracking-[0.1em] text-[#C9A465] uppercase sm:text-[10px] sm:tracking-[0.14em]">
                      Capital Advised
                    </p>
                  </div>
                  <div className="min-w-0 border-l border-white/12 pl-2.5 sm:pl-4">
                    <p className="font-tabular text-base font-semibold tracking-tight text-[#F5F2EB] sm:text-xl">
                      48h SLA
                    </p>
                    <p className="mt-0.5 font-tabular text-[8px] tracking-[0.1em] text-[#C9A465] uppercase sm:text-[10px] sm:tracking-[0.14em]">
                      Partner SLA
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Seamless 3D Corridor Sculpture Column */}
              <div className="animate-editorial-delay-1 min-w-0 lg:col-span-5">
                <EastAfricaNetwork3D
                  activeHubId={activeHubId}
                  onSelectHub={setActiveHubId}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 2: FULL-BLEED ARCHITECTURAL PHOTO STATEMENT BAND
           ============================================================ */}
        <section className="relative min-h-[390px] overflow-hidden border-b border-[rgba(14,22,19,0.14)] bg-[#0B1411] sm:min-h-[450px] lg:min-h-[500px]">
          <img
            src="/images/hero-architecture.webp"
            alt="Nairobi architectural glass facade at Delta Corner Westlands"
            className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-center transition-transform duration-700 hover:scale-[1.05]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0B1411]/92 via-[#0B1411]/55 to-[#0B1411]/25"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B1411]/80 via-transparent to-[#0B1411]/30"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto flex min-h-[390px] max-w-7xl flex-col justify-between px-4 py-10 sm:min-h-[450px] sm:px-6 sm:py-12 lg:min-h-[500px] lg:px-8 lg:py-14">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
              <span className="font-tabular text-[10px] tracking-[0.2em] text-[#C9A465] uppercase sm:text-[11px]">
                Delta Corner · Westlands, Nairobi · 01°15&apos;S 36°48&apos;E
              </span>
              <span className="font-tabular text-[10px] tracking-[0.16em] text-[#F5F2EB]/70 uppercase">
                KRA · CBK · EAC · DFI Capital
              </span>
            </div>

            <div className="mt-10 max-w-2xl border-l-2 border-[#C9A465] bg-[#0B1411]/78 p-6 backdrop-blur-md sm:p-8 lg:p-10">
              <p className="font-tabular text-[10px] tracking-[0.2em] text-[#C9A465] uppercase">
                The Meridian Standard
              </p>
              <h2
                className="mt-3 font-editorial font-normal tracking-[-0.02em] text-[#F5F2EB]"
                style={{
                  fontSize: "clamp(2rem, 3.8vw, 3.4rem)",
                  lineHeight: 1.04,
                }}
              >
                Built for the complexity of East African enterprise.
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-[#F5F2EB]/78 sm:text-[15px]">
                We combine boardroom-grade Kenyan regulatory rigor with modern AI
                workflow execution—eliminating Big-Four bureaucracy while delivering
                defensible financial and operational outcomes.
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 3: PRACTICE AREAS — CRISP ALABASTER (#F7F5F0)
            Interactive Numbered Editorial Index + Dark Dossier Panel
           ============================================================ */}
        <section
          id="practices"
          className="scroll-mt-20 border-b border-[rgba(14,22,19,0.12)] bg-[#F7F5F0] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-end gap-6 border-b border-[rgba(14,22,19,0.14)] pb-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-tabular text-[11px] tracking-[0.2em] text-[#9A7B4F] uppercase">
                  01 / Practice Architecture
                </p>
                <h2
                  className="mt-2.5 font-editorial font-normal tracking-[-0.02em] text-[#0E1613]"
                  style={{
                    fontSize: "clamp(2.1rem, 4vw, 3.5rem)",
                    lineHeight: 1.04,
                  }}
                >
                  Four core practices. One senior partner bench.
                </h2>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <p className="text-sm leading-relaxed text-[#4A5550]">
                  Select any discipline to inspect deliverables, fee bands, and
                  typical engagement velocity.
                </p>
              </div>
            </div>

            {/* Asymmetric 12-Col Editorial Index + Active Obsidian Dossier */}
            <div className="mt-10 grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left 7 cols: Interactive numbered editorial list */}
              <div className="divide-y divide-[rgba(14,22,19,0.12)] border-y border-[rgba(14,22,19,0.12)] lg:col-span-7">
                {PRACTICE_AREAS.map((area) => {
                  const isActive = area.id === activePractice.id;
                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => setActivePracticeId(area.id)}
                      onMouseEnter={() => setActivePracticeId(area.id)}
                      className={
                        "group relative flex w-full cursor-pointer items-start gap-5 px-4 py-6 text-left transition-all duration-200 sm:gap-7 sm:px-5 " +
                        (isActive
                          ? "bg-white shadow-[inset_3px_0_0_0_#9A7B4F]"
                          : "bg-transparent hover:bg-white/60")
                      }
                    >
                      <span
                        className={
                          "font-editorial text-4xl leading-none transition-colors duration-200 sm:text-5xl " +
                          (isActive
                            ? "text-[#9A7B4F]"
                            : "text-[#0E1613]/20 group-hover:text-[#0E1613]/45")
                        }
                      >
                        {area.number}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h3 className="font-editorial text-2xl leading-tight text-[#0E1613] sm:text-[26px]">
                            {area.title}
                          </h3>
                          <ArrowUpRight
                            className={
                              "h-4 w-4 shrink-0 transition-transform duration-200 " +
                              (isActive
                                ? "translate-x-0.5 -translate-y-0.5 text-[#9A7B4F]"
                                : "text-[#0E1613]/30 group-hover:text-[#0E1613]")
                            }
                          />
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 font-tabular text-[11px] tracking-[0.06em] text-[#4A5550]">
                          <span>{area.startingKsh}</span>
                          <span className="text-[#9A7B4F]">·</span>
                          <span>{area.typicalDuration}</span>
                        </div>

                        {/* Mobile inline detail expansion */}
                        {isActive && (
                          <p className="mt-3 text-xs leading-relaxed text-[#4A5550] lg:hidden">
                            {area.summary}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right 5 cols: High-contrast Obsidian Dossier Panel */}
              <div className="relative border border-[#0B1411] bg-[#0B1411] p-6 text-[#F5F2EB] sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
                <span className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#C9A465]" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#C9A465]" aria-hidden="true" />

                <div className="flex items-center justify-between border-b border-white/12 pb-4">
                  <span className="font-tabular text-[10px] tracking-[0.2em] text-[#C9A465] uppercase">
                    Practice Dossier · {activePractice.number}
                  </span>
                  <span className="font-tabular text-[10px] tracking-[0.12em] text-[#F5F2EB]/60 uppercase">
                    {activePractice.typicalDuration}
                  </span>
                </div>

                <h3 className="mt-5 font-editorial text-3xl leading-tight text-[#F5F2EB]">
                  {activePractice.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#F5F2EB]/76">
                  {activePractice.summary}
                </p>

                <div className="mt-6 border-t border-white/12 pt-5">
                  <p className="font-tabular text-[10px] tracking-[0.18em] text-[#C9A465] uppercase">
                    Core Deliverables
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {activePractice.deliverables.map((item, idx) => (
                      <li key={item} className="flex items-start gap-3 text-xs leading-relaxed text-[#F5F2EB]/88 sm:text-[13px]">
                        <span className="mt-0.5 font-tabular text-[10px] text-[#C9A465]">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-baseline justify-between border-t border-white/12 pt-4">
                  <div>
                    <p className="font-tabular text-[10px] tracking-[0.16em] text-[#F5F2EB]/55 uppercase">
                      Indicative Engagement
                    </p>
                    <p className="mt-1 font-tabular text-base font-semibold text-[#C9A465]">
                      {activePractice.startingKsh}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEstPracticeId(activePractice.id);
                      handleOpenEstimator();
                    }}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 bg-[#C9A465] px-4 py-2.5 text-xs font-semibold text-[#0B1411] transition-colors hover:bg-[#D9B77B]"
                  >
                    Estimate Scope
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeArea(activePractice.title);
                      document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-white/20 px-4 py-2.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#C9A465] hover:text-[#C9A465]"
                  >
                    Book Call
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 4: CASE STUDIES / IMPACT SHOWCASE — DEEP SLATE-FOREST (#111C18)
           ============================================================ */}
        <section
          id="work"
          className="bg-slate-forest-grid scroll-mt-20 border-b border-white/10 py-16 text-[#F5F2EB] lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-end gap-6 border-b border-white/12 pb-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-tabular text-[11px] tracking-[0.2em] text-[#C9A465] uppercase">
                  02 / Selected Mandates &amp; Verified Impact
                </p>
                <h2
                  className="mt-2.5 font-editorial font-normal tracking-[-0.02em] text-[#F5F2EB]"
                  style={{
                    fontSize: "clamp(2.1rem, 4.1vw, 3.6rem)",
                    lineHeight: 1.03,
                  }}
                >
                  Measured in KSh recovered, facilities closed, and hours
                  eliminated.
                </h2>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <p className="text-sm leading-relaxed text-[#F5F2EB]/68">
                  Confidential executive briefs from recent Kenyan and EAC
                  mandates. Click any mandate for the full boardroom dossier.
                </p>
              </div>
            </div>

            {/* Lead Featured Mandate (12-col Asymmetric Split) */}
            <article className="mt-10 grid overflow-hidden border border-white/12 bg-[#0B1411]/85 lg:grid-cols-12">
              <div className="relative min-h-[260px] overflow-hidden lg:col-span-6 lg:min-h-[380px]">
                <img
                  src={leadCase.image}
                  alt={leadCase.imageAlt}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#0B1411]/90 via-[#0B1411]/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#0B1411]/25 lg:to-[#0B1411]/90"
                  aria-hidden="true"
                />
                <div className="absolute top-4 left-4 border border-[#C9A465]/45 bg-[#0B1411]/85 px-3 py-1 font-tabular text-[10px] tracking-[0.18em] text-[#C9A465] uppercase backdrop-blur-sm">
                  {leadCase.code} · {leadCase.timeline}
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
                <div>
                  <p className="font-tabular text-[10px] tracking-[0.16em] text-[#F5F2EB]/55 uppercase">
                    {leadCase.sector} · {leadCase.corridor}
                  </p>
                  <h3 className="mt-2 font-editorial text-3xl leading-tight text-[#F5F2EB] sm:text-4xl">
                    {leadCase.client}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#F5F2EB]/76">
                    {leadCase.headline}
                  </p>

                  {/* Monumental Brass Impact Callout */}
                  <div className="mt-6 flex items-baseline gap-4 border-y border-white/12 py-4">
                    <span className="font-editorial text-4xl text-[#C9A465] sm:text-5xl">
                      {leadCase.impactMetric}
                    </span>
                    <span className="font-tabular text-[11px] tracking-[0.14em] text-[#F5F2EB]/65 uppercase">
                      {leadCase.impactLabel}
                    </span>
                  </div>

                  {/* Visual Metric Bars */}
                  <div className="mt-5 space-y-3">
                    {(CASE_METRIC_BARS[leadCase.id] || []).map((bar) => (
                      <div key={bar.label}>
                        <div className="flex items-center justify-between font-tabular text-[11px]">
                          <span className="text-[#F5F2EB]/70">{bar.label}</span>
                          <span className="font-semibold text-[#C9A465]">{bar.value}</span>
                        </div>
                        <div className="mt-1.5 h-[3px] w-full bg-white/10">
                          <div
                            className="animate-metric-bar h-full bg-gradient-to-r from-[#2D6A4F] to-[#C9A465]"
                            style={{ width: `${bar.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => setActiveBrief(leadCase)}
                    className="inline-flex cursor-pointer items-center gap-2 bg-[#F5F2EB] px-5 py-2.5 text-xs font-semibold text-[#0B1411] transition-colors hover:bg-[#C9A465]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Read Executive Brief
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>

            {/* Secondary Mandates (2-Column Architectural Dark Showcase) */}
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {secondaryCases.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between overflow-hidden border border-white/12 bg-[#0B1411]/85 transition-colors hover:border-[#C9A465]/45"
                >
                  <div>
                    <div className="relative h-56 overflow-hidden sm:h-64">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#0B1411] via-[#0B1411]/35 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute top-4 left-4 border border-[#C9A465]/45 bg-[#0B1411]/85 px-2.5 py-1 font-tabular text-[10px] tracking-[0.16em] text-[#C9A465] uppercase backdrop-blur-sm">
                        {item.code} · {item.timeline}
                      </div>
                      <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-3">
                        <div>
                          <p className="font-tabular text-[10px] tracking-[0.14em] text-[#F5F2EB]/65 uppercase">
                            {item.corridor}
                          </p>
                          <h3 className="mt-1 font-editorial text-2xl leading-tight text-[#F5F2EB] sm:text-[28px]">
                            {item.client}
                          </h3>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-editorial text-3xl leading-none text-[#C9A465]">
                            {item.impactMetric}
                          </p>
                          <p className="mt-1 font-tabular text-[9px] tracking-[0.14em] text-[#F5F2EB]/65 uppercase">
                            {item.impactLabel}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="text-sm leading-relaxed text-[#F5F2EB]/76">
                        {item.headline}
                      </p>

                      <div className="mt-5 space-y-3">
                        {(CASE_METRIC_BARS[item.id] || []).map((bar) => (
                          <div key={bar.label}>
                            <div className="flex items-center justify-between font-tabular text-[11px]">
                              <span className="text-[#F5F2EB]/68">{bar.label}</span>
                              <span className="font-semibold text-[#C9A465]">{bar.value}</span>
                            </div>
                            <div className="mt-1.5 h-[3px] w-full bg-white/10">
                              <div
                                className="animate-metric-bar h-full bg-gradient-to-r from-[#2D6A4F] to-[#C9A465]"
                                style={{ width: `${bar.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-white/10 px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setActiveBrief(item)}
                      className="inline-flex cursor-pointer items-center gap-2 font-tabular text-[11px] font-medium tracking-[0.12em] text-[#C9A465] uppercase transition-colors hover:text-[#F5F2EB]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Open Executive Brief
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 5: ENGAGEMENT SCOPE & ROI ESTIMATOR — WARM STONE (#EFECE5)
           ============================================================ */}
        <section
          id="estimator"
          className="scroll-mt-20 border-b border-[rgba(14,22,19,0.12)] bg-[#EFECE5] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-end gap-6 border-b border-[rgba(14,22,19,0.14)] pb-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-tabular text-[11px] tracking-[0.2em] text-[#9A7B4F] uppercase">
                  03 / Transparent Commercial Architecture
                </p>
                <h2
                  className="mt-2.5 font-editorial font-normal tracking-[-0.02em] text-[#0E1613]"
                  style={{
                    fontSize: "clamp(2.1rem, 4vw, 3.5rem)",
                    lineHeight: 1.04,
                  }}
                >
                  Engagement Scope &amp; ROI Estimator
                </h2>
              </div>
              <div className="lg:col-span-4 lg:text-right">
                <p className="text-sm leading-relaxed text-[#4A5550]">
                  Configure your mandate parameters for real-time KSh / USD fee
                  ranges and projected 12-month financial impact.
                </p>
              </div>
            </div>

            <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
              {/* Left 7 Cols: Structured Architectural Controls */}
              <div className="space-y-6 border border-[rgba(14,22,19,0.12)] bg-[#F7F5F0] p-6 sm:p-8 lg:col-span-7">
                {/* 1. Practice Area */}
                <div>
                  <label className="block font-tabular text-[10px] font-medium tracking-[0.18em] text-[#9A7B4F] uppercase">
                    01 · Practice Discipline
                  </label>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {PRACTICE_AREAS.map((area) => {
                      const active = estPracticeId === area.id;
                      return (
                        <button
                          key={area.id}
                          type="button"
                          onClick={() => setEstPracticeId(area.id)}
                          className={
                            "flex cursor-pointer items-start gap-3 border p-3.5 text-left transition-all duration-200 " +
                            (active
                              ? "border-[#0B1411] bg-[#0B1411] text-[#F5F2EB]"
                              : "border-[rgba(14,22,19,0.14)] bg-white text-[#0E1613] hover:border-[#9A7B4F]")
                          }
                        >
                          <span
                            className={
                              "font-tabular text-[11px] " +
                              (active ? "text-[#C9A465]" : "text-[#9A7B4F]")
                            }
                          >
                            {area.number}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold leading-snug">
                              {area.shortTitle}
                            </p>
                            <p
                              className={
                                "mt-1 font-tabular text-[10px] " +
                                (active ? "text-[#F5F2EB]/65" : "text-[#4A5550]")
                              }
                            >
                              {area.startingKsh}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Team Size & Velocity */}
                <div className="grid gap-6 border-t border-[rgba(14,22,19,0.1)] pt-6 sm:grid-cols-2">
                  <div>
                    <label className="block font-tabular text-[10px] font-medium tracking-[0.18em] text-[#9A7B4F] uppercase">
                      02 · Organization Headcount
                    </label>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(["10–50", "50–250", "250+"] as TeamSize[]).map((size) => {
                        const active = estTeamSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setEstTeamSize(size)}
                            className={
                              "cursor-pointer border px-2.5 py-2.5 font-tabular text-xs font-medium transition-colors " +
                              (active
                                ? "border-[#0B1411] bg-[#0B1411] text-[#C9A465]"
                                : "border-[rgba(14,22,19,0.14)] bg-white text-[#0E1613] hover:border-[#9A7B4F]")
                            }
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block font-tabular text-[10px] font-medium tracking-[0.18em] text-[#9A7B4F] uppercase">
                      03 · Delivery Velocity
                    </label>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "standard", label: "Standard" },
                          { id: "accelerated", label: "Accelerated" },
                          { id: "urgent", label: "Rapid" },
                        ] as { id: UrgencyLevel; label: string }[]
                      ).map((u) => {
                        const active = estUrgency === u.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => setEstUrgency(u.id)}
                            className={
                              "cursor-pointer border px-1.5 py-2.5 text-[10px] font-medium transition-colors sm:text-[11px] " +
                              (active
                                ? "border-[#0B1411] bg-[#0B1411] text-[#C9A465]"
                                : "border-[rgba(14,22,19,0.14)] bg-white text-[#0E1613] hover:border-[#9A7B4F]")
                            }
                          >
                            {u.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. AI Operations Retainer Toggle */}
                <div className="border-t border-[rgba(14,22,19,0.1)] pt-6">
                  <button
                    type="button"
                    onClick={() => setEstAiRetainer((v) => !v)}
                    className={
                      "flex w-full cursor-pointer items-center justify-between gap-4 border p-4 text-left transition-all duration-200 " +
                      (estAiRetainer
                        ? "border-[#1B4332] bg-[#1B4332]/8"
                        : "border-[rgba(14,22,19,0.14)] bg-white hover:border-[#9A7B4F]")
                    }
                  >
                    <div className="flex items-start gap-3">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7B4F]" />
                      <div>
                        <p className="text-xs font-semibold text-[#0E1613] sm:text-[13px]">
                          Include AI Operations &amp; n8n Workflow Retainer
                        </p>
                        <p className="mt-0.5 text-xs text-[#4A5550]">
                          24/7 AI intake desk, automated KRA/ERP reconciliation alerts,
                          and monthly partner optimization.
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors " +
                        (estAiRetainer ? "bg-[#1B4332]" : "bg-[#0E1613]/20")
                      }
                    >
                      <span
                        className={
                          "h-5 w-5 rounded-full bg-white shadow-sm transition-transform " +
                          (estAiRetainer ? "translate-x-5" : "translate-x-0")
                        }
                      />
                    </span>
                  </button>
                </div>
              </div>

              {/* Right 5 Cols: Dramatic Dark-Ink Live Estimate Readout Card */}
              <div className="relative border border-[#0B1411] bg-[#0B1411] p-6 text-[#F5F2EB] sm:p-8 lg:col-span-5">
                <span className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#C9A465]" aria-hidden="true" />
                <span className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-[#C9A465]" aria-hidden="true" />

                <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
                  <span className="font-tabular text-[10px] tracking-[0.2em] text-[#C9A465] uppercase">
                    Live Commercial Readout
                  </span>
                  <span className="font-tabular text-[10px] tracking-[0.12em] text-[#F5F2EB]/60">
                    {estimate.durationLabel}
                  </span>
                </div>

                <div className="mt-5">
                  <p className="font-tabular text-[10px] tracking-[0.16em] text-[#F5F2EB]/55 uppercase">
                    Estimated Mandate Fee Range
                  </p>
                  <p className="mt-1.5 font-editorial text-2xl leading-tight text-[#F5F2EB] sm:text-[32px]">
                    {formatKsh(estimate.minKsh)}{" "}
                    <span className="text-[#C9A465]">–</span>{" "}
                    {formatKsh(estimate.maxKsh)}
                  </p>
                  <p className="mt-1 font-tabular text-xs text-[#F5F2EB]/60">
                    Approx. USD {estimate.minUsd.toLocaleString("en-US")} – USD{" "}
                    {estimate.maxUsd.toLocaleString("en-US")}
                    {estAiRetainer && (
                      <span className="text-[#C9A465]">
                        {" "}
                        · +{formatKsh(estimate.retainerMonthlyKsh)}/mo AI Retainer
                      </span>
                    )}
                  </p>
                </div>

                {/* Projected Annual ROI Indicator */}
                <div className="mt-5 border border-white/12 bg-white/[0.03] p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-tabular text-[10px] tracking-[0.14em] text-[#F5F2EB]/65 uppercase">
                      Modeled 12-Month Impact / ROI
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-tabular text-base font-semibold text-[#C9A465]">
                      {formatKsh(estimate.estimatedAnnualRoiKsh)}+
                    </span>
                  </div>
                  <div className="mt-2.5 h-[3px] w-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#2D6A4F] to-[#C9A465] transition-all duration-500"
                      style={{ width: estAiRetainer ? "88%" : "68%" }}
                    />
                  </div>
                </div>

                {/* Deliverable Chips */}
                <div className="mt-5">
                  <p className="font-tabular text-[10px] tracking-[0.16em] text-[#F5F2EB]/55 uppercase">
                    Included Deliverables
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {estimate.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5 text-xs text-[#F5F2EB]/85">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A465]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={sendEstimateToConsult}
                  className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-[#C9A465] px-5 py-3 text-xs font-semibold tracking-[0.04em] text-[#0B1411] transition-colors hover:bg-[#D8B67A]"
                >
                  Send Scope to Consultation Form
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 6: CONSULTATION SCHEDULER — CRISP ALABASTER (#F7F5F0)
           ============================================================ */}
        <section
          id="consult"
          className="scroll-mt-20 border-b border-[rgba(14,22,19,0.12)] bg-[#F7F5F0] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              {/* Left 5 Cols: Partner Office Photography & Westlands HQ Details */}
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="font-tabular text-[11px] tracking-[0.2em] text-[#9A7B4F] uppercase">
                    04 / Executive Consultation
                  </p>
                  <h2
                    className="mt-2.5 font-editorial font-normal tracking-[-0.02em] text-[#0E1613]"
                    style={{
                      fontSize: "clamp(2rem, 3.8vw, 3.2rem)",
                      lineHeight: 1.05,
                    }}
                  >
                    Schedule a confidential partner briefing.
                  </h2>
                  <p className="mt-3.5 text-sm leading-relaxed text-[#4A5550]">
                    Every inquiry is logged directly into our Nairobi partner CRM
                    with a 48-hour written scope SLA—no junior sales screening.
                  </p>

                  {/* Partner Office Architectural Image */}
                  <div className="relative mt-6 overflow-hidden border border-[rgba(14,22,19,0.14)]">
                    <img
                      src="/images/executive-lounge.webp"
                      alt="Meridian East Africa Westlands Nairobi executive partner lounge"
                      className="h-52 w-full object-cover sm:h-56"
                    />
                    <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-[#0B1411]/88 via-[#0B1411]/40 to-transparent p-4 text-[#F5F2EB]">
                      <p className="font-tabular text-[10px] tracking-[0.16em] text-[#C9A465] uppercase">
                        Nairobi Partner Desk
                      </p>
                      <p className="mt-0.5 text-xs text-[#F5F2EB]/90">
                        Delta Corner, Oracle Tower · Westlands, Nairobi
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3 border-t border-[rgba(14,22,19,0.12)] pt-5 text-xs text-[#4A5550]">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9A7B4F]" />
                    <span>Delta Corner, Waiyaki Way, Westlands, Nairobi</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#9A7B4F]" />
                    <span className="font-tabular">+254 711 082 400 · WhatsApp &amp; Direct Desk</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#9A7B4F]" />
                    <span className="font-tabular">partners@meridianeastafrica.co.ke</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#9A7B4F]" />
                    <span>Mon–Fri · 8:00 AM – 6:00 PM EAT (Nairobi)</span>
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: High-Contrast Live Supabase Intake Form */}
              <div className="border border-[rgba(14,22,19,0.14)] bg-white p-6 sm:p-8 lg:col-span-7">
                {confirmation ? (
                  <div className="py-6">
                    <div className="flex items-center gap-2.5 text-[#1B4332]">
                      <CheckCircle2 className="h-6 w-6" />
                      <span className="font-tabular text-xs font-semibold tracking-[0.14em] uppercase">
                        Briefing Logged · Ref {confirmation.ref_code}
                      </span>
                    </div>
                    <h3 className="mt-4 font-editorial text-3xl text-[#0E1613]">
                      Thank you, {confirmation.company_name}.
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A5550]">
                      Your consultation request for{" "}
                      <strong className="text-[#0E1613]">
                        {confirmation.preferred_date} at {confirmation.preferred_slot}
                      </strong>{" "}
                      has been recorded in our Executive CRM Desk. A senior partner
                      will confirm within 4 business hours.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <a
                        href={confirmation.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#1B4332] px-5 py-2.5 text-xs font-semibold text-[#F5F2EB] transition-colors hover:bg-[#0B1411]"
                      >
                        Confirm via WhatsApp Desk
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <Link
                        href="/admin"
                        className="inline-flex items-center gap-2 border border-[rgba(14,22,19,0.18)] px-5 py-2.5 text-xs font-medium text-[#0E1613] transition-colors hover:border-[#0B1411]"
                      >
                        View in Executive CRM
                      </Link>
                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        className="cursor-pointer px-3 py-2.5 text-xs text-[#4A5550] underline underline-offset-4 hover:text-[#0E1613]"
                      >
                        Submit another inquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitLead} className="space-y-5">
                    <div className="flex items-center justify-between border-b border-[rgba(14,22,19,0.1)] pb-3.5">
                      <span className="font-tabular text-[10px] font-semibold tracking-[0.18em] text-[#0E1613] uppercase">
                        Mandate Intake Dossier
                      </span>
                      <span className="font-tabular text-[10px] tracking-[0.12em] text-[#9A7B4F] uppercase">
                        Live Supabase CRM Sync
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="company_name" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Organization / Group Name *
                        </label>
                        <input
                          id="company_name"
                          type="text"
                          required
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g. Savannah Industrial Holdings"
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none transition-colors focus:border-[#0B1411] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact_name" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Executive Contact *
                        </label>
                        <input
                          id="contact_name"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="e.g. David Kamau, CFO"
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none transition-colors focus:border-[#0B1411] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="email" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Work Email *
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.co.ke"
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none transition-colors focus:border-[#0B1411] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Direct Phone / WhatsApp *
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+254 7XX XXX XXX"
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none transition-colors focus:border-[#0B1411] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="practice_area" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Practice Area
                        </label>
                        <select
                          id="practice_area"
                          value={practiceArea}
                          onChange={(e) => setPracticeArea(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none focus:border-[#0B1411] focus:bg-white"
                        >
                          {PRACTICE_AREAS.map((p) => (
                            <option key={p.id} value={p.title}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="budget_tier" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Indicative Budget Band
                        </label>
                        <select
                          id="budget_tier"
                          value={budgetTier}
                          onChange={(e) => setBudgetTier(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none focus:border-[#0B1411] focus:bg-white"
                        >
                          {BUDGET_TIERS.map((tier) => (
                            <option key={tier} value={tier}>
                              {tier}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="company_size" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Headcount
                        </label>
                        <select
                          id="company_size"
                          value={companySize}
                          onChange={(e) => setCompanySize(e.target.value as TeamSize)}
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3 py-2.5 text-xs text-[#0E1613] outline-none focus:border-[#0B1411] focus:bg-white"
                        >
                          <option value="10–50">10–50 staff</option>
                          <option value="50–250">50–250 staff</option>
                          <option value="250+">250+ enterprise</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="preferred_date" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Preferred Date
                        </label>
                        <input
                          id="preferred_date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3 py-2.5 font-tabular text-xs text-[#0E1613] outline-none focus:border-[#0B1411] focus:bg-white"
                        />
                      </div>

                      <div>
                        <label htmlFor="preferred_slot" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                          Time Slot (EAT)
                        </label>
                        <select
                          id="preferred_slot"
                          value={preferredSlot}
                          onChange={(e) => setPreferredSlot(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3 py-2.5 font-tabular text-xs text-[#0E1613] outline-none focus:border-[#0B1411] focus:bg-white"
                        >
                          {NAIROBI_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="brief" className="block text-[11px] font-semibold tracking-[0.06em] text-[#0E1613] uppercase">
                        Mandate Context / Objectives
                      </label>
                      <textarea
                        id="brief"
                        rows={3}
                        value={brief}
                        onChange={(e) => setBrief(e.target.value)}
                        placeholder="Share key KRA/EAC objectives, capital timeline, or operational bottlenecks…"
                        className="mt-1.5 w-full border border-[rgba(14,22,19,0.18)] bg-[#F7F5F0] px-3.5 py-2.5 text-xs text-[#0E1613] outline-none transition-colors focus:border-[#0B1411] focus:bg-white"
                      />
                    </div>

                    {submitError && (
                      <p className="border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                        {submitError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="font-tabular text-[10px] tracking-[0.08em] text-[#4A5550] uppercase">
                        NDA-Protected Intake · 48h Partner SLA
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex cursor-pointer items-center gap-2 bg-[#0B1411] px-6 py-3 text-xs font-semibold tracking-[0.04em] text-[#F5F2EB] transition-colors hover:bg-[#1B4332] disabled:opacity-50"
                      >
                        {submitting ? "Logging Request…" : "Confirm Partner Briefing"}
                        <ArrowUpRight className="h-4 w-4 text-[#C9A465]" />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          CHAPTER 7: BOLD DEEP-OBSIDIAN EXECUTIVE FOOTER (#0B1411)
         ============================================================ */}
      <footer className="bg-[#0B1411] pt-14 pb-10 text-[#F5F2EB]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-b border-white/12 pb-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-tabular text-[10px] tracking-[0.22em] text-[#C9A465] uppercase">
                Nairobi · Mombasa · Kigali · Kampala · Dar es Salaam · Addis Ababa
              </p>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F5F2EB]/72">
                Independent corporate advisory, KRA &amp; EAC regulatory strategy,
                capital structuring, and AI workflow operations for East African
                enterprise.
              </p>
              <button
                type="button"
                onClick={handleOpenAdvisor}
                className="mt-6 inline-flex cursor-pointer items-center gap-2 border border-[#C9A465]/50 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-[#F5F2EB] transition-colors hover:border-[#C9A465] hover:bg-[#C9A465]/15"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#C9A465]" />
                Open AI Advisory Desk
              </button>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              <div>
                <p className="font-tabular text-[10px] tracking-[0.18em] text-[#C9A465] uppercase">
                  Navigation
                </p>
                <ul className="mt-3.5 space-y-2 text-xs text-[#F5F2EB]/72">
                  <li>
                    <a href="#practices" className="transition-colors hover:text-[#F5F2EB]">
                      Practice Areas
                    </a>
                  </li>
                  <li>
                    <a href="#work" className="transition-colors hover:text-[#F5F2EB]">
                      Selected Mandates
                    </a>
                  </li>
                  <li>
                    <a href="#estimator" className="transition-colors hover:text-[#F5F2EB]">
                      Scope Estimator
                    </a>
                  </li>
                  <li>
                    <a href="#consult" className="transition-colors hover:text-[#F5F2EB]">
                      Book Consultation
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-tabular text-[10px] tracking-[0.18em] text-[#C9A465] uppercase">
                  Client Operations
                </p>
                <ul className="mt-3.5 space-y-2 text-xs text-[#F5F2EB]/72">
                  <li>
                    <Link href="/portal" className="transition-colors hover:text-[#C9A465]">
                      Client Engagement Portal
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin" className="transition-colors hover:text-[#C9A465]">
                      Executive CRM Desk
                    </Link>
                  </li>
                  <li className="font-tabular text-[11px] text-[#F5F2EB]/45">
                    Demo Codes: MEA-2026-001
                  </li>
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="font-tabular text-[10px] tracking-[0.18em] text-[#C9A465] uppercase">
                  Nairobi HQ
                </p>
                <p className="mt-3.5 text-xs leading-relaxed text-[#F5F2EB]/72">
                  Delta Corner, Westlands
                  <br />
                  Nairobi, Kenya
                  <br />
                  <span className="font-tabular text-[#F5F2EB]/55">+254 711 082 400</span>
                </p>
              </div>
            </div>
          </div>

          {/* Monumental Architectural Wordmark */}
          <div className="border-b border-white/10 py-8">
            <p
              className="font-editorial tracking-[-0.03em] text-[#F5F2EB]/92 select-none"
              style={{
                fontSize: "clamp(2.5rem, 8.2vw, 7.2rem)",
                lineHeight: 0.92,
              }}
            >
              Meridian <span className="italic text-[#C9A465]">East Africa</span>
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-tabular text-[10px] tracking-[0.14em] text-[#F5F2EB]/48 uppercase">
            <span>© {new Date().getFullYear()} Meridian East Africa Advisory LLP</span>
            <span>Flagship Architecture by Origin Technologies</span>
          </div>
        </div>
      </footer>

      {/* ============================================================
          EXECUTIVE BRIEF MODAL
         ============================================================ */}
      {activeBrief && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1411]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={"Executive brief for " + activeBrief.client}
          onClick={() => setActiveBrief(null)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-[#C9A465]/40 bg-[#F7F5F0] text-[#0E1613] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/12 bg-[#0B1411] px-6 py-5 text-[#F5F2EB]">
              <div>
                <p className="font-tabular text-[10px] tracking-[0.18em] text-[#C9A465] uppercase">
                  {activeBrief.code} · {activeBrief.sector}
                </p>
                <h3 className="mt-1 font-editorial text-2xl sm:text-3xl">
                  {activeBrief.client}
                </h3>
                <p className="mt-1 font-tabular text-[11px] text-[#F5F2EB]/65">
                  Corridor: {activeBrief.corridor} · Delivered in {activeBrief.timeline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBrief(null)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-white/20 text-[#F5F2EB] transition-colors hover:border-[#C9A465] hover:text-[#C9A465]"
                aria-label="Close executive brief"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-3">
                {activeBrief.outcomes.map((o) => (
                  <div
                    key={o.label}
                    className="border border-[rgba(14,22,19,0.12)] bg-white p-3.5"
                  >
                    <p className="font-tabular text-lg font-semibold text-[#1B4332] sm:text-xl">
                      {o.value}
                    </p>
                    <p className="mt-1 font-tabular text-[9px] tracking-[0.12em] text-[#4A5550] uppercase">
                      {o.label}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="font-tabular text-[10px] font-semibold tracking-[0.16em] text-[#9A7B4F] uppercase">
                  Client Challenge
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#0E1613]/85">
                  {activeBrief.challenge}
                </p>
              </div>

              <div>
                <h4 className="font-tabular text-[10px] font-semibold tracking-[0.16em] text-[#9A7B4F] uppercase">
                  Meridian Intervention
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {activeBrief.intervention.map((step) => (
                    <li key={step} className="flex items-start gap-2.5 text-sm text-[#0E1613]/85">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <blockquote className="border-l-2 border-[#9A7B4F] bg-[#EFECE5] px-5 py-4">
                <p className="font-editorial text-xl italic text-[#0E1613]">
                  “{activeBrief.quote}”
                </p>
                <footer className="mt-1.5 font-tabular text-[11px] text-[#4A5550]">
                  — {activeBrief.quoteAuthor}
                </footer>
              </blockquote>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[rgba(14,22,19,0.12)] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveBrief(null)}
                  className="cursor-pointer border border-[rgba(14,22,19,0.2)] px-4 py-2 text-xs font-medium text-[#0E1613] hover:border-[#0B1411]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = activeBrief.client;
                    setActiveBrief(null);
                    setBrief(`Interested in a similar mandate to ${title}.`);
                    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-[#0B1411] px-5 py-2 text-xs font-semibold text-[#F5F2EB] hover:bg-[#1B4332]"
                >
                  Request Similar Mandate
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#C9A465]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Advisory Desk Drawer (triggered from Header & Footer) */}
      <AiAdvisor
        onPrefillConsult={handlePrefillFromAdvisor}
        onOpenEstimator={handleOpenEstimator}
      />
    </div>
  );
}
