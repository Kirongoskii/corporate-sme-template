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
  CheckCircle2,
  Building2,
  MessageSquare,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import AiAdvisor from "@/components/AiAdvisor";
import {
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
      <div className="flex h-[320px] flex-col items-center justify-center border border-[rgba(13,13,13,0.12)] bg-[#F9F8F5] font-tabular text-[11px] tracking-[0.16em] text-[#1D3E8A] uppercase">
        Rendering East Africa Blueprint Globe…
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
    <div className="min-h-screen bg-[#F9F8F5] text-[#0D0D0D]">
      <SiteHeader currentPath="/" />
      <ScrollProgressBar />

      <main>
        {/* ============================================================
            CHAPTER 1: SWISS EDITORIAL / FINANCIAL PRESS SPLIT HERO
           ============================================================ */}
        <section className="bg-swiss-paper border-b border-[rgba(13,13,13,0.14)]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left 7 Columns — Monumental Editorial Headline + Metrics Strip */}
              <div className="flex flex-col justify-between py-6 sm:py-8 lg:col-span-7 lg:border-r lg:border-[rgba(13,13,13,0.14)] lg:py-5 lg:pr-10 xl:py-8">
                <div>
                  <h1 className="animate-editorial-in font-editorial text-[44px] leading-[0.96] tracking-[-0.02em] text-[#0D0D0D] sm:text-[58px] lg:text-[62px] xl:text-[72px]">
                    Strategic Advisory Across Six East African Corridors.
                  </h1>

                  {/* Signature Cobalt Accent Rule */}
                  <div
                    className="animate-hairline-draw mt-5 h-[2.5px] w-14 bg-[#1D3E8A]"
                    aria-hidden="true"
                  />

                  <p className="animate-editorial-delay-1 mt-4 max-w-xl text-[15px] leading-[1.6] text-[#2A2D34] sm:text-[16px]">
                    Meridian East Africa partners with boards, management teams, and
                    investors to navigate complexity, unlock value, and drive enduring
                    impact across the region.
                  </p>

                  <p className="animate-editorial-delay-1 mt-3 text-[13.5px] font-semibold tracking-[0.01em] text-[#0D0D0D] sm:text-[14px]">
                    Independent. Advisory-led. East Africa focused.
                  </p>
                </div>

                {/* Horizontal 1px-Divided 3-Column Tabular Metrics Strip */}
                <div className="animate-editorial-delay-2 mt-5 border-t border-[rgba(13,13,13,0.22)] pt-3.5">
                  <div className="grid grid-cols-3 divide-x divide-[rgba(13,13,13,0.16)]">
                    <div className="pr-3 sm:pr-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-5 w-5 shrink-0 fill-[#1D3E8A]/15 text-[#1D3E8A]" />
                        <span className="font-editorial text-[30px] leading-none text-[#0D0D0D] sm:text-[34px]">
                          6
                        </span>
                      </div>
                      <p className="mt-1.5 text-[9px] font-bold tracking-[0.14em] text-[#0D0D0D] uppercase sm:text-[10px]">
                        Regional Hubs
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#4A4E57] sm:text-[10.5px]">
                        Nairobi · Mombasa · Kigali · Kampala · Dar es Salaam · Addis Ababa
                      </p>
                    </div>

                    <div className="px-3 sm:px-4">
                      <span className="block font-editorial text-[26px] leading-none text-[#0D0D0D] sm:text-[34px]">
                        KSh 14B+
                      </span>
                      <p className="mt-1.5 text-[9px] font-bold tracking-[0.14em] text-[#0D0D0D] uppercase sm:text-[10px]">
                        Advised
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#4A4E57] sm:text-[10.5px]">
                        2021–2026 | Transactions &amp; Mandates
                      </p>
                    </div>

                    <div className="pl-3 sm:pl-4">
                      <span className="block font-editorial text-[30px] leading-none text-[#0D0D0D] sm:text-[34px]">
                        48h
                      </span>
                      <p className="mt-1.5 text-[9px] font-bold tracking-[0.14em] text-[#0D0D0D] uppercase sm:text-[10px]">
                        Partner SLA
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-[#4A4E57] sm:text-[10.5px]">
                        First Response Commitment
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 5 Columns — Light-Mode 3D Architectural Wireframe Blueprint Globe */}
              <div className="flex flex-col justify-center border-t border-[rgba(13,13,13,0.14)] py-5 lg:col-span-5 lg:border-t-0 lg:py-4 lg:pl-8">
                <EastAfricaNetwork3D
                  activeHubId={activeHubId}
                  onSelectHub={setActiveHubId}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 2: ARCHITECTURAL STATEMENT BAND
           ============================================================ */}
        <section className="relative overflow-hidden border-b border-[rgba(13,13,13,0.14)] bg-[#0D0D0D]">
          <div className="relative min-h-[380px] sm:min-h-[430px] lg:min-h-[470px]">
            <img
              src="/images/hero-architecture.webp"
              alt="Meridian East Africa architectural headquarters in Westlands, Nairobi"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#0D0D0D]/70 via-[#0D0D0D]/25 to-transparent"
              aria-hidden="true"
            />

            <div className="relative mx-auto flex min-h-[380px] max-w-7xl items-end px-4 py-10 sm:min-h-[430px] sm:px-6 lg:min-h-[470px] lg:items-center lg:px-8">
              <div className="max-w-lg border-l-[3px] border-[#1D3E8A] bg-[#F9F8F5] p-6 shadow-xl sm:p-8">
                <p className="font-tabular text-[10px] font-semibold tracking-[0.16em] text-[#1D3E8A] uppercase">
                  Delta Corner, Westlands · Editorial Mandate
                </p>
                <h2 className="mt-2 font-editorial text-[32px] leading-[1.04] text-[#0D0D0D] sm:text-[38px]">
                  Institutional Rigour Built for East African Growth Enterprise.
                </h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-[#4A4E57]">
                  From KRA eTIMS tax architecture and cross-border EAC structuring to
                  autonomous AI operations, our partners execute directly alongside
                  leadership teams — never behind junior handoffs.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[rgba(13,13,13,0.12)] pt-4">
                  <a
                    href="#practices"
                    className="inline-flex items-center gap-2 bg-[#0D0D0D] px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#1D3E8A]"
                  >
                    <span>Explore Practices</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleOpenAdvisor}
                    className="inline-flex cursor-pointer items-center gap-2 border border-[rgba(13,13,13,0.22)] bg-transparent px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#0D0D0D] uppercase transition-colors hover:border-[#1D3E8A] hover:text-[#1D3E8A]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#1D3E8A]" />
                    <span>Ask Advisory Desk</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 3: PRACTICE ARCHITECTURE (#practices)
           ============================================================ */}
        <section
          id="practices"
          className="scroll-mt-[68px] border-b border-[rgba(13,13,13,0.14)] bg-[#F9F8F5] py-14 sm:py-18 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[rgba(13,13,13,0.16)] pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-tabular text-[10.5px] font-semibold tracking-[0.16em] text-[#1D3E8A] uppercase">
                  01 / Practice Architecture
                </p>
                <h2 className="mt-2 font-editorial text-[38px] leading-[1.02] text-[#0D0D0D] sm:text-[48px]">
                  Four Specialist Desks. One Integrated Mandate.
                </h2>
              </div>
              <p className="max-w-md text-[13.5px] leading-relaxed text-[#4A4E57]">
                Select any practice below to inspect deliverables, partner oversight,
                and typical East African engagement timelines.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Left 7 Columns — Swiss Numbered Practice Index */}
              <div className="divide-y divide-[rgba(13,13,13,0.14)] border-y border-[rgba(13,13,13,0.14)] lg:col-span-7">
                {PRACTICE_AREAS.map((practice) => {
                  const isActive = practice.id === activePractice.id;
                  return (
                    <button
                      key={practice.id}
                      type="button"
                      onClick={() => setActivePracticeId(practice.id)}
                      className={
                        "group flex w-full cursor-pointer items-start gap-4 py-5 text-left transition-colors sm:gap-6 sm:px-4 " +
                        (isActive
                          ? "border-l-[3px] border-l-[#1D3E8A] bg-[#F1EFEA] pl-3 sm:pl-4"
                          : "border-l-[3px] border-l-transparent hover:bg-[#F1EFEA]/60")
                      }
                    >
                      <span
                        className={
                          "font-tabular text-xs font-semibold tracking-[0.12em] pt-1 " +
                          (isActive ? "text-[#1D3E8A]" : "text-[#4A4E57]")
                        }
                      >
                        {practice.number}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-editorial text-[26px] leading-tight text-[#0D0D0D] sm:text-[30px]">
                            {practice.title}
                          </h3>
                          <ArrowUpRight
                            className={
                              "h-4 w-4 shrink-0 transition-transform " +
                              (isActive
                                ? "translate-x-0.5 -translate-y-0.5 text-[#1D3E8A]"
                                : "text-[#4A4E57] group-hover:text-[#1D3E8A]")
                            }
                          />
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#4A4E57]">
                          {practice.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-tabular text-[10px] tracking-[0.1em] text-[#4A4E57] uppercase">
                          <span className="text-[#1D3E8A]">{practice.typicalDuration}</span>
                          <span>·</span>
                          <span>{practice.startingKsh}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right 5 Columns — High-Contrast Jet-Black Sticky Practice Dossier */}
              <div className="lg:col-span-5">
                <div className="sticky top-[88px] border border-[#0D0D0D] bg-[#0D0D0D] p-6 text-[#F9F8F5] sm:p-8">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <span className="font-tabular text-[10px] tracking-[0.16em] text-[#9BB8EA] uppercase">
                      Practice Dossier · {activePractice.number}
                    </span>
                    <span className="font-tabular text-[10px] tracking-[0.12em] text-white/60 uppercase">
                      {activePractice.typicalDuration}
                    </span>
                  </div>

                  <h3 className="mt-5 font-editorial text-[32px] leading-[1.06] text-[#F9F8F5]">
                    {activePractice.title}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/75">
                    {activePractice.summary}
                  </p>

                  <div className="mt-6 border-t border-white/15 pt-5">
                    <p className="font-tabular text-[10px] tracking-[0.15em] text-[#9BB8EA] uppercase">
                      Core Mandate Deliverables
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {activePractice.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[13px] leading-snug text-[#F9F8F5]/90"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6D93D6]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 border-t border-white/15 pt-4">
                    <div className="flex items-center justify-between font-tabular text-[11px] text-white/70">
                      <span>Engagement Anchor</span>
                      <span className="text-[#F9F8F5]">{activePractice.startingKsh}</span>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEstPracticeId(activePractice.id);
                        handleOpenEstimator();
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#1D3E8A] px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#274FA8]"
                    >
                      <span>Scope Mandate</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrefillFromAdvisor(activePractice.title)}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 border border-white/25 px-4 py-3 text-[11px] font-semibold tracking-[0.12em] text-[#F9F8F5] uppercase transition-colors hover:border-white hover:bg-white/10"
                    >
                      <span>Book Partner</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 4: MANDATES & IMPACT (#work) — FT SPECIAL REPORT DARK INSERT
           ============================================================ */}
        <section
          id="work"
          className="bg-editorial-insert scroll-mt-[68px] border-b border-white/15 py-14 text-[#F9F8F5] sm:py-18 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-tabular text-[10.5px] font-semibold tracking-[0.16em] text-[#9BB8EA] uppercase">
                  02 / Selected Mandates &amp; Verified Impact
                </p>
                <h2 className="mt-2 font-editorial text-[38px] leading-[1.02] text-[#F9F8F5] sm:text-[48px]">
                  Measured Commercial Outcomes Across the Region.
                </h2>
              </div>
              <p className="max-w-md text-[13.5px] leading-relaxed text-white/70">
                Audited client results across Kenyan agribusiness, Mombasa maritime
                cold-chain, and Nairobi fintech underwriting.
              </p>
            </div>

            {/* Lead Mandate Full-Width Editorial Feature */}
            <article className="mt-10 grid grid-cols-1 border border-white/15 bg-[#141518] lg:grid-cols-12">
              <div className="relative min-h-[260px] lg:col-span-6 lg:min-h-[380px]">
                <img
                  src="/images/corridor-logistics.webp"
                  alt={leadCase.client}
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute top-4 left-4 bg-[#0D0D0D]/90 px-3 py-1.5 font-tabular text-[10px] tracking-[0.14em] text-[#9BB8EA] uppercase">
                  {leadCase.sector} · {leadCase.corridor}
                </div>
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-tabular text-[10px] tracking-[0.14em] text-white/55 uppercase">
                      Featured Mandate 01
                    </span>
                    <span className="bg-[#1D3E8A] px-2.5 py-1 font-tabular text-[10px] font-semibold tracking-[0.1em] text-[#F9F8F5] uppercase">
                      {leadCase.impactMetric}
                    </span>
                  </div>

                  <h3 className="mt-3 font-editorial text-[30px] leading-[1.08] text-[#F9F8F5] sm:text-[36px]">
                    {leadCase.client}
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/75">
                    {leadCase.challenge}
                  </p>

                  {/* Cobalt-Blue Animated KPI Impact Bars */}
                  <div className="mt-6 space-y-3.5 border-t border-white/12 pt-5">
                    {(CASE_METRIC_BARS[leadCase.id] ?? []).map((bar) => (
                      <div key={bar.label}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-white/75">{bar.label}</span>
                          <span className="font-tabular font-semibold text-[#9BB8EA]">
                            {bar.value}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full bg-white/10">
                          <div
                            className="animate-metric-bar h-full bg-[#2E5BC4]"
                            style={{ width: `${bar.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5">
                  <span className="font-tabular text-[11px] text-white/60">
                    Duration: {leadCase.timeline}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveBrief(leadCase)}
                    className="inline-flex cursor-pointer items-center gap-2 bg-[#1D3E8A] px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#274FA8]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Read Executive Brief</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Secondary 2-Column Mandates Grid */}
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {secondaryCases.map((cs, idx) => (
                <article
                  key={cs.id}
                  className="flex flex-col justify-between border border-white/15 bg-[#141518]"
                >
                  <div>
                    <div className="relative h-52 w-full overflow-hidden border-b border-white/12">
                      <img
                        src={
                          idx === 0
                            ? "/images/advisory-table.webp"
                            : "/images/executive-lounge.webp"
                        }
                        alt={cs.client}
                        className="h-full w-full object-cover object-center"
                      />
                      <div className="absolute top-3 left-3 bg-[#0D0D0D]/90 px-2.5 py-1 font-tabular text-[10px] tracking-[0.12em] text-[#9BB8EA] uppercase">
                        {cs.sector} · {cs.corridor}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-tabular text-[10px] tracking-[0.14em] text-white/50 uppercase">
                          Mandate 0{idx + 2}
                        </span>
                        <span className="border border-[#2E5BC4] px-2 py-0.5 font-tabular text-[10px] font-medium text-[#9BB8EA]">
                          {cs.impactMetric}
                        </span>
                      </div>
                      <h3 className="mt-2.5 font-editorial text-[26px] leading-tight text-[#F9F8F5]">
                        {cs.client}
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-white/70">
                        {cs.challenge}
                      </p>

                      <div className="mt-5 space-y-3 border-t border-white/12 pt-4">
                        {(CASE_METRIC_BARS[cs.id] ?? []).map((bar) => (
                          <div key={bar.label}>
                            <div className="flex items-center justify-between text-[11.5px]">
                              <span className="text-white/70">{bar.label}</span>
                              <span className="font-tabular font-semibold text-[#9BB8EA]">
                                {bar.value}
                              </span>
                            </div>
                            <div className="mt-1 h-1.5 w-full bg-white/10">
                              <div
                                className="animate-metric-bar h-full bg-[#2E5BC4]"
                                style={{ width: `${bar.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/12 px-6 py-4">
                    <span className="font-tabular text-[11px] text-white/55">
                      {cs.timeline}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveBrief(cs)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#9BB8EA] uppercase transition-colors hover:text-white"
                    >
                      <span>Executive Brief</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 5: SCOPE & ROI ESTIMATOR (#estimator) — WARM STONE BAND
           ============================================================ */}
        <section
          id="estimator"
          className="scroll-mt-[68px] border-b border-[rgba(13,13,13,0.14)] bg-[#F1EFEA] py-14 sm:py-18 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[rgba(13,13,13,0.16)] pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-tabular text-[10.5px] font-semibold tracking-[0.16em] text-[#1D3E8A] uppercase">
                  03 / Commercial Scope &amp; ROI Estimator
                </p>
                <h2 className="mt-2 font-editorial text-[38px] leading-[1.02] text-[#0D0D0D] sm:text-[48px]">
                  Transparent KSh &amp; USD Fee Architecture.
                </h2>
              </div>
              <p className="max-w-md text-[13.5px] leading-relaxed text-[#4A4E57]">
                Configure your practice desk, organization headcount, and urgency
                to generate an indicative commercial band and pre-fill your discovery brief.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left 7 Columns — Swiss Grid Controls */}
              <div className="space-y-6 border border-[rgba(13,13,13,0.14)] bg-[#F9F8F5] p-6 sm:p-8 lg:col-span-7">
                {/* 1. Practice Desk */}
                <div>
                  <label className="block font-tabular text-[10.5px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase">
                    1. Primary Practice Desk
                  </label>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {PRACTICE_AREAS.map((p) => {
                      const active = estPracticeId === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setEstPracticeId(p.id)}
                          className={
                            "cursor-pointer border px-3.5 py-3 text-left transition-colors " +
                            (active
                              ? "border-[#1D3E8A] bg-[#1D3E8A] text-[#F9F8F5]"
                              : "border-[rgba(13,13,13,0.16)] bg-white text-[#0D0D0D] hover:border-[#1D3E8A]")
                          }
                        >
                          <span
                            className={
                              "block font-tabular text-[10px] tracking-[0.12em] uppercase " +
                              (active ? "text-[#D7E2F7]" : "text-[#4A4E57]")
                            }
                          >
                            Desk {p.number}
                          </span>
                          <span className="mt-0.5 block text-xs font-semibold leading-snug">
                            {p.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Organization Scale */}
                <div>
                  <label className="block font-tabular text-[10.5px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase">
                    2. Organization Headcount
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {(["10–50", "50–250", "250+"] as TeamSize[]).map((sz) => {
                      const active = estTeamSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setEstTeamSize(sz)}
                          className={
                            "cursor-pointer border py-2.5 text-center font-tabular text-xs font-semibold transition-colors " +
                            (active
                              ? "border-[#0D0D0D] bg-[#0D0D0D] text-[#F9F8F5]"
                              : "border-[rgba(13,13,13,0.16)] bg-white text-[#0D0D0D] hover:border-[#1D3E8A]")
                          }
                        >
                          {sz} Staff
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Delivery Cadence */}
                <div>
                  <label className="block font-tabular text-[10.5px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase">
                    3. Mandate Cadence &amp; Urgency
                  </label>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "standard", label: "Standard" },
                        { id: "accelerated", label: "Accelerated" },
                        { id: "urgent", label: "Board Urgent" },
                      ] as { id: UrgencyLevel; label: string }[]
                    ).map((u) => {
                      const active = estUrgency === u.id;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => setEstUrgency(u.id)}
                          className={
                            "cursor-pointer border py-2.5 text-center text-xs font-semibold transition-colors " +
                            (active
                              ? "border-[#0D0D0D] bg-[#0D0D0D] text-[#F9F8F5]"
                              : "border-[rgba(13,13,13,0.16)] bg-white text-[#0D0D0D] hover:border-[#1D3E8A]")
                          }
                        >
                          {u.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. AI Operations Retainer Toggle */}
                <div className="flex items-center justify-between gap-4 border-t border-[rgba(13,13,13,0.14)] pt-5">
                  <div>
                    <p className="text-xs font-semibold text-[#0D0D0D]">
                      Include AI Workflow &amp; Compliance Retainer
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#4A4E57]">
                      Automated KRA eTIMS checks, n8n executive digests, and dedicated AI triage desk.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={estAiRetainer}
                    onClick={() => setEstAiRetainer((v) => !v)}
                    className={
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border transition-colors " +
                      (estAiRetainer
                        ? "border-[#1D3E8A] bg-[#1D3E8A]"
                        : "border-[rgba(13,13,13,0.25)] bg-[#E5E2DB]")
                    }
                  >
                    <span
                      className={
                        "inline-block h-4 w-4 bg-white transition-transform " +
                        (estAiRetainer ? "translate-x-5" : "translate-x-1")
                      }
                    />
                  </button>
                </div>
              </div>

              {/* Right 5 Columns — Crisp Jet-Black Commercial Readout Card */}
              <div className="flex flex-col justify-between border border-[#0D0D0D] bg-[#0D0D0D] p-6 text-[#F9F8F5] sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-white/15 pb-3">
                    <span className="font-tabular text-[10px] tracking-[0.16em] text-[#9BB8EA] uppercase">
                      Indicative Commercial Band
                    </span>
                    <span className="font-tabular text-[10px] text-white/60 uppercase">
                      {estimate.durationLabel}
                    </span>
                  </div>

                  <p className="mt-4 text-xs font-medium text-white/75">
                    {estimate.practiceTitle} · {estTeamSize} Staff
                  </p>

                  <div className="mt-2 font-editorial text-[34px] leading-none text-[#F9F8F5] sm:text-[40px]">
                    {formatKsh(estimate.minKsh)} – {formatKsh(estimate.maxKsh)}
                  </div>
                  <p className="mt-2 font-tabular text-xs text-[#9BB8EA]">
                    Approx. USD {estimate.minUsd.toLocaleString()} – USD{" "}
                    {estimate.maxUsd.toLocaleString()}
                  </p>

                  {estAiRetainer && (
                    <div className="mt-4 border border-white/15 bg-white/5 px-3.5 py-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/80">AI Operations Retainer</span>
                        <span className="font-tabular font-semibold text-[#9BB8EA]">
                          +{formatKsh(estimate.retainerMonthlyKsh)}/mo
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 border-t border-white/15 pt-4">
                    <p className="font-tabular text-[10px] tracking-[0.14em] text-white/60 uppercase">
                      Included in Scope
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {estimate.deliverables.map((d) => (
                        <li
                          key={d}
                          className="flex items-start gap-2 text-[12.5px] text-white/85"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6D93D6]" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/15 pt-5">
                  <button
                    type="button"
                    onClick={sendEstimateToConsult}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 bg-[#1D3E8A] px-5 py-3.5 text-xs font-semibold tracking-[0.14em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#274FA8]"
                  >
                    <span>Transfer Scope to Discovery Brief</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="mt-2.5 text-center font-tabular text-[10px] text-white/55">
                    Non-binding estimate · Partner confirmation within 48 hours
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 6: CONSULTATION SCHEDULER (#consult)
           ============================================================ */}
        <section
          id="consult"
          className="scroll-mt-[68px] border-b border-[rgba(13,13,13,0.14)] bg-[#F9F8F5] py-14 sm:py-18 lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[rgba(13,13,13,0.16)] pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-tabular text-[10.5px] font-semibold tracking-[0.16em] text-[#1D3E8A] uppercase">
                  04 / Discovery &amp; Partner Intake
                </p>
                <h2 className="mt-2 font-editorial text-[38px] leading-[1.02] text-[#0D0D0D] sm:text-[48px]">
                  Schedule an Executive Consultation.
                </h2>
              </div>
              <p className="max-w-md text-[13.5px] leading-relaxed text-[#4A4E57]">
                Every mandate begins with a confidential 45-minute partner review in
                Westlands, Nairobi or via secure video briefing across the EAC.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left 7 Columns — Swiss Intake Form */}
              <div className="border border-[rgba(13,13,13,0.14)] bg-white p-6 sm:p-8 lg:col-span-7">
                {confirmation ? (
                  <div className="space-y-5 py-4">
                    <div className="flex items-center gap-3 text-[#1D3E8A]">
                      <CheckCircle2 className="h-7 w-7 shrink-0" />
                      <div>
                        <p className="font-tabular text-[10px] font-semibold tracking-[0.16em] uppercase">
                          Consultation Dossier Logged
                        </p>
                        <h3 className="font-editorial text-3xl text-[#0D0D0D]">
                          Reference {confirmation.ref_code}
                        </h3>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#4A4E57]">
                      Thank you. Your inquiry for{" "}
                      <strong className="text-[#0D0D0D]">{confirmation.company_name}</strong>{" "}
                      has been recorded in the Meridian Executive CRM for{" "}
                      <strong className="text-[#0D0D0D]">
                        {confirmation.preferred_date} ({confirmation.preferred_slot})
                      </strong>
                      . A managing partner will respond within 48 hours.
                    </p>

                    <div className="flex flex-wrap gap-3 border-t border-[rgba(13,13,13,0.12)] pt-5">
                      <a
                        href={confirmation.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#1D3E8A] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#142D69]"
                      >
                        <span>Confirm via Westlands WhatsApp Desk</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        className="cursor-pointer border border-[rgba(13,13,13,0.2)] px-4 py-3 text-xs font-semibold tracking-[0.12em] text-[#0D0D0D] uppercase hover:border-[#1D3E8A]"
                      >
                        Submit Another Brief
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitLead} className="space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="company_name"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Organization Name *
                        </label>
                        <input
                          id="company_name"
                          type="text"
                          required
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="e.g. Rift Valley Agro Holdings Ltd"
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#1D3E8A] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact_name"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Executive Contact *
                        </label>
                        <input
                          id="contact_name"
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Full name & title"
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#1D3E8A] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="email"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Corporate Email *
                        </label>
                        <input
                          id="email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.co.ke"
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#1D3E8A] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="phone"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Direct Phone / WhatsApp *
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+254 7XX XXX XXX"
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#1D3E8A] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="practice_area"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Practice Desk
                        </label>
                        <select
                          id="practice_area"
                          value={practiceArea}
                          onChange={(e) => setPracticeArea(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3 py-2.5 text-xs text-[#0D0D0D] outline-none focus:border-[#1D3E8A] focus:bg-white"
                        >
                          {PRACTICE_AREAS.map((p) => (
                            <option key={p.id} value={p.title}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="budget_tier"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Mandate Band
                        </label>
                        <select
                          id="budget_tier"
                          value={budgetTier}
                          onChange={(e) => setBudgetTier(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3 py-2.5 text-xs text-[#0D0D0D] outline-none focus:border-[#1D3E8A] focus:bg-white"
                        >
                          {BUDGET_TIERS.map((tier) => (
                            <option key={tier} value={tier}>
                              {tier}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="company_size"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Team Scale
                        </label>
                        <select
                          id="company_size"
                          value={companySize}
                          onChange={(e) => setCompanySize(e.target.value as TeamSize)}
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3 py-2.5 text-xs text-[#0D0D0D] outline-none focus:border-[#1D3E8A] focus:bg-white"
                        >
                          <option value="10–50">10–50 Staff</option>
                          <option value="50–250">50–250 Staff</option>
                          <option value="250+">250+ Staff</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="preferred_date"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Preferred Date (EAT)
                        </label>
                        <input
                          id="preferred_date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3.5 py-2.5 font-tabular text-xs text-[#0D0D0D] outline-none focus:border-[#1D3E8A] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="preferred_slot"
                          className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                        >
                          Preferred Window
                        </label>
                        <select
                          id="preferred_slot"
                          value={preferredSlot}
                          onChange={(e) => setPreferredSlot(e.target.value)}
                          className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3 py-2.5 text-xs text-[#0D0D0D] outline-none focus:border-[#1D3E8A] focus:bg-white"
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
                      <label
                        htmlFor="brief"
                        className="block font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
                      >
                        Mandate Context &amp; Objectives
                      </label>
                      <textarea
                        id="brief"
                        rows={3}
                        value={brief}
                        onChange={(e) => setBrief(e.target.value)}
                        placeholder="Outline your tax, expansion, capital, or AI workflow priorities..."
                        className="mt-1.5 w-full border border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none transition-colors focus:border-[#1D3E8A] focus:bg-white"
                      />
                    </div>

                    {submitError && (
                      <div className="border border-red-700/30 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
                        {submitError}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(13,13,13,0.12)] pt-4">
                      <span className="font-tabular text-[10.5px] text-[#4A4E57]">
                        NDA-protected intake · Direct partner routing
                      </span>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex cursor-pointer items-center gap-2 bg-[#1D3E8A] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#142D69] disabled:opacity-50"
                      >
                        <span>
                          {submitting ? "Logging Dossier…" : "Request Discovery Call"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Right 5 Columns — Westlands HQ Dossier & Photo */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                <div className="overflow-hidden border border-[rgba(13,13,13,0.14)] bg-white">
                  <img
                    src="/images/executive-lounge.webp"
                    alt="Meridian East Africa Westlands Nairobi executive briefing lounge"
                    className="h-52 w-full object-cover object-center"
                  />
                  <div className="p-6">
                    <p className="font-tabular text-[10px] font-semibold tracking-[0.16em] text-[#1D3E8A] uppercase">
                      Nairobi Headquarters
                    </p>
                    <h3 className="mt-1.5 font-editorial text-2xl text-[#0D0D0D]">
                      Delta Corner, Westlands
                    </h3>
                    <div className="mt-4 space-y-2.5 text-xs text-[#4A4E57]">
                      <p className="flex items-center gap-2.5">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#1D3E8A]" />
                        <span>6th Floor, Chiromo Road, Westlands, Nairobi</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-[#1D3E8A]" />
                        <span className="font-tabular">+254 20 790 4410</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#1D3E8A]" />
                        <span className="font-tabular">partners@meridianeastafrica.co.ke</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#1D3E8A]" />
                        <span>Mon – Fri · 08:00 – 18:00 EAT</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-l-[3px] border-[#1D3E8A] bg-[#F1EFEA] p-5">
                  <p className="font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#1D3E8A] uppercase">
                    Instant Triage Option
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#0D0D0D]">
                    Need immediate guidance on KRA eTIMS deadlines, EAC subsidiary setup,
                    or retainer scope before booking?
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenAdvisor}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold tracking-[0.1em] text-[#1D3E8A] uppercase hover:underline"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Launch Meridian Advisory Desk →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ============================================================
          CHAPTER 7: BOLD JET-BLACK EDITORIAL FOOTER
         ============================================================ */}
      <footer className="bg-[#0D0D0D] pt-14 pb-10 text-[#F9F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="font-tabular text-[10px] tracking-[0.18em] text-[#9BB8EA] uppercase">
                Meridian East Africa · Est. Nairobi
              </p>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-white/70">
                Independent corporate advisory, KRA/EAC regulatory strategy, and AI
                operational systems for East African boards and growth enterprises.
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="font-tabular text-[10px] tracking-[0.16em] text-white/50 uppercase">
                Navigation
              </p>
              <ul className="mt-3 space-y-2 text-xs text-white/80">
                <li>
                  <a href="#practices" className="hover:text-[#9BB8EA]">
                    Practices
                  </a>
                </li>
                <li>
                  <a href="#work" className="hover:text-[#9BB8EA]">
                    Selected Mandates
                  </a>
                </li>
                <li>
                  <a href="#estimator" className="hover:text-[#9BB8EA]">
                    Scope Estimator
                  </a>
                </li>
                <li>
                  <a href="#consult" className="hover:text-[#9BB8EA]">
                    Book Discovery
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="font-tabular text-[10px] tracking-[0.16em] text-white/50 uppercase">
                Client &amp; Partner Systems
              </p>
              <ul className="mt-3 space-y-2 text-xs text-white/80">
                <li>
                  <Link href="/portal" className="hover:text-[#9BB8EA]">
                    Client Engagement Portal
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[#9BB8EA]">
                    Executive CRM Pipeline
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleOpenAdvisor}
                    className="cursor-pointer hover:text-[#9BB8EA]"
                  >
                    AI Advisory Desk
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Oversized Swiss Masthead Wordmark */}
          <div className="pt-8">
            <p className="font-editorial text-[42px] leading-none tracking-[0.06em] text-[#F9F8F5] uppercase sm:text-[68px] lg:text-[88px]">
              Meridian East Africa
            </p>
            <div className="mt-5 flex flex-col justify-between gap-2 border-t border-white/12 pt-4 font-tabular text-[10px] tracking-[0.1em] text-white/50 uppercase sm:flex-row">
              <span>© 2026 Meridian East Africa Advisory LLP · All Rights Reserved</span>
              <span>Nairobi · Mombasa · Kigali · Kampala · Dar es Salaam · Addis Ababa</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ============================================================
          EXECUTIVE BRIEF MODAL
         ============================================================ */}
      {activeBrief && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeBrief.client}
          onClick={() => setActiveBrief(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden border border-[#0D0D0D] bg-[#F9F8F5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/15 bg-[#0D0D0D] px-6 py-4 text-[#F9F8F5]">
              <div>
                <p className="font-tabular text-[10px] tracking-[0.14em] text-[#9BB8EA] uppercase">
                  Executive Mandate Brief · {activeBrief.sector} · {activeBrief.corridor}
                </p>
                <h3 className="mt-1 font-editorial text-2xl leading-tight sm:text-3xl">
                  {activeBrief.client}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveBrief(null)}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-white/20 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close executive brief"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-2 gap-3 border-b border-[rgba(13,13,13,0.14)] pb-4">
                <div>
                  <p className="font-tabular text-[10px] tracking-[0.12em] text-[#4A4E57] uppercase">
                    Headline Impact
                  </p>
                  <p className="mt-0.5 font-editorial text-2xl text-[#1D3E8A]">
                    {activeBrief.impactMetric}
                  </p>
                </div>
                <div>
                  <p className="font-tabular text-[10px] tracking-[0.12em] text-[#4A4E57] uppercase">
                    Engagement Window
                  </p>
                  <p className="mt-0.5 font-editorial text-2xl text-[#0D0D0D]">
                    {activeBrief.timeline}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#1D3E8A] uppercase">
                  Situation &amp; Mandate
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2A2D34]">
                  {activeBrief.challenge}
                </p>
              </div>

              <div>
                <h4 className="font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#1D3E8A] uppercase">
                  Meridian Execution Architecture
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {activeBrief.intervention.map((step) => (
                    <li key={step} className="flex items-start gap-2 text-sm text-[#2A2D34]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1D3E8A]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-tabular text-[10px] font-semibold tracking-[0.14em] text-[#1D3E8A] uppercase">
                  Verified Outcomes
                </h4>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {activeBrief.outcomes.map((item) => (
                    <div
                      key={item.label}
                      className="border border-[rgba(13,13,13,0.14)] bg-white p-3"
                    >
                      <p className="font-editorial text-xl text-[#1D3E8A]">{item.value}</p>
                      <p className="mt-0.5 text-[11px] text-[#4A4E57]">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <blockquote className="border-l-[3px] border-[#1D3E8A] bg-[#F1EFEA] p-4">
                <p className="font-editorial text-lg italic leading-snug text-[#0D0D0D]">
                  &ldquo;{activeBrief.quote}&rdquo;
                </p>
                <footer className="mt-1.5 font-tabular text-[11px] text-[#4A4E57]">
                  — {activeBrief.quoteAuthor}
                </footer>
              </blockquote>
            </div>

            <div className="flex items-center justify-between border-t border-[rgba(13,13,13,0.14)] bg-[#F1EFEA] px-6 py-3.5">
              <span className="font-tabular text-[10px] tracking-[0.1em] text-[#4A4E57] uppercase">
                Meridian East Africa · Mandate Archive
              </span>
              <button
                type="button"
                onClick={() => {
                  const sectorTitle = activeBrief.sector;
                  setActiveBrief(null);
                  setBrief(`Inquiry inspired by ${sectorTitle} mandate (${activeBrief.code}).`);
                  handlePrefillFromAdvisor();
                }}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#1D3E8A] px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-[#F9F8F5] uppercase hover:bg-[#142D69]"
              >
                <span>Request Similar Scope</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Advisory Desk Drawer */}
      <AiAdvisor
        onPrefillConsult={handlePrefillFromAdvisor}
        onOpenEstimator={handleOpenEstimator}
      />
    </div>
  );
}
