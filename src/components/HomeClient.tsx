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
      <div className="flex h-[398px] flex-col items-center justify-center border border-[rgba(17,24,39,0.14)] bg-[#111827] text-xs tracking-[0.14em] text-[#C4A46F] uppercase">
        Initializing EAC 3D Corridor…
      </div>
    ),
  }
);

export default function HomeClient() {
  const [activeHubId, setActiveHubId] = useState<HubId>("nairobi");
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

  const totalRegionalClients = REGIONAL_HUBS.reduce(
    (sum, h) => sum + h.activeClients,
    0
  );

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111827]">
      <SiteHeader currentPath="/" />
      <ScrollProgressBar />

      {/* HERO SECTION — Tightly framed for 1024×540 desktop & 390×844 mobile */}
      <section className="border-b border-[rgba(17,24,39,0.12)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[1.14fr_0.86fr] lg:items-center lg:gap-8 lg:px-8 lg:py-5">
          {/* Left Editorial Column */}
          <div className="animate-editorial-in flex flex-col justify-between">
            <div>
              <div className="mb-3 flex items-center gap-3 text-[11px] font-medium tracking-[0.16em] text-[#4B5563] uppercase">
                <span className="inline-block h-1.5 w-1.5 bg-[#1B4332]" />
                <span>Delta Corner · Westlands, Nairobi</span>
              </div>

              <h1 className="font-editorial text-[2.6rem] leading-[1.03] tracking-[-0.015em] text-[#111827] sm:text-[3.25rem] lg:text-[3.2rem]">
                Strategic advisory &amp;{" "}
                <em className="text-[#1B4332]">operational precision</em> for
                East African enterprise.
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#4B5563] sm:text-[15px]">
                Meridian East Africa partners with Kenyan SMEs and regional
                corporate groups on KRA/EAC regulatory architecture, DFI capital
                readiness, and audited AI workflow transformation.
              </p>

              {/* Primary CTAs */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href="#consult"
                  className="inline-flex items-center gap-2 border border-[#111827] bg-[#111827] px-4 py-2.5 text-xs font-medium tracking-[0.04em] text-[#F8F7F4] transition-colors hover:border-[#1B4332] hover:bg-[#1B4332]"
                >
                  Book a Discovery Call
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="#estimator"
                  className="inline-flex items-center gap-2 border border-[rgba(17,24,39,0.24)] bg-white px-4 py-2.5 text-xs font-medium tracking-[0.04em] text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#EFECE6]"
                >
                  Estimate Scope
                </a>
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-[#1B4332] underline decoration-[#9A7B4F] underline-offset-4 transition-colors hover:text-[#111827]"
                >
                  Client Portal
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Verified Showcase Metric Ledger */}
            <div className="mt-4 grid grid-cols-3 border-t border-[rgba(17,24,39,0.12)] pt-4">
              <div className="pr-3">
                <p className="font-tabular text-lg font-medium text-[#111827] sm:text-xl">
                  KSh 4.8B+
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                  Capital &amp; tax value advised
                </p>
              </div>
              <div className="border-l border-[rgba(17,24,39,0.12)] px-3">
                <p className="font-tabular text-lg font-medium text-[#111827] sm:text-xl">
                  6 Hubs
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                  {totalRegionalClients} active EAC mandates
                </p>
              </div>
              <div className="border-l border-[rgba(17,24,39,0.12)] pl-3">
                <p className="font-tabular text-lg font-medium text-[#111827] sm:text-xl">
                  48 hrs
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                  Written scope memo SLA
                </p>
              </div>
            </div>
          </div>

          {/* Right 3D Architectural Network Sculpture */}
          <div className="w-full">
            <EastAfricaNetwork3D
              activeHubId={activeHubId}
              onSelectHub={setActiveHubId}
            />
          </div>
        </div>
      </section>

      {/* 01 / ARCHITECTURAL STUDIO SPREAD */}
      <section className="border-b border-[rgba(17,24,39,0.12)] bg-[#EFECE6]/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:px-8 lg:py-16">
          <div className="overflow-hidden border border-[rgba(17,24,39,0.14)] bg-white">
            <img
              src="/images/hero-architecture.webp"
              alt="Meridian East Africa sunlit executive office atrium in Westlands, Nairobi"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between space-y-5">
            <p className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
              01 / Independent Advisory
            </p>
            <h2 className="font-editorial text-3xl leading-[1.08] text-[#111827] sm:text-4xl">
              Partner-led execution without Big-Four overhead.
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              Every Meridian mandate is led directly by a Nairobi-based
              principal—combining KRA/CBK regulatory fluency, corridor-level
              unit economics, and modern AI workflow engineering under one
              accountable engagement code.
            </p>
            <div className="grid grid-cols-2 gap-4 border-t border-[rgba(17,24,39,0.12)] pt-4 text-xs">
              <div>
                <p className="font-semibold text-[#111827]">Westlands HQ</p>
                <p className="mt-0.5 text-[#4B5563]">
                  Delta Corner, 6th Floor, Nairobi
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#111827]">Live Transparency</p>
                <p className="mt-0.5 text-[#4B5563]">
                  Real-time milestone portal for every client
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / PRACTICE AREAS */}
      <section id="practices" className="scroll-mt-20 border-b border-[rgba(17,24,39,0.12)] py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[rgba(17,24,39,0.12)] pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
                02 / Practice Areas
              </p>
              <h2 className="mt-2 font-editorial text-3xl leading-tight text-[#111827] sm:text-4xl">
                Four focused disciplines built for regional scale.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#4B5563]">
              Fixed-milestone engagements priced transparently in Kenya
              Shillings, with optional AI operations retainers post-handover.
            </p>
          </div>

          <div className="grid grid-cols-1 border-t border-l border-[rgba(17,24,39,0.14)] md:grid-cols-2">
            {PRACTICE_AREAS.map((p) => (
              <article
                key={p.id}
                className="flex flex-col justify-between border-r border-b border-[rgba(17,24,39,0.14)] bg-white p-6 transition-colors hover:bg-[#F8F7F4] sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-tabular text-xs font-medium text-[#9A7B4F]">
                      PRACTICE {p.number}
                    </span>
                    <span className="font-tabular text-xs text-[#4B5563]">
                      {p.typicalDuration}
                    </span>
                  </div>
                  <h3 className="mt-3 font-editorial text-2xl leading-snug text-[#111827] sm:text-[1.75rem]">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                    {p.summary}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[rgba(17,24,39,0.1)] pt-4">
                    {p.deliverables.map((d) => (
                      <li
                        key={d}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#111827]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[rgba(17,24,39,0.1)] pt-4">
                  <span className="font-tabular text-xs font-medium text-[#111827]">
                    {p.startingKsh}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEstPracticeId(p.id);
                      document
                        .getElementById("estimator")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#1B4332] hover:text-[#111827]"
                  >
                    Estimate Scope
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 / SELECTED MANDATES (CASE STUDIES) */}
      <section
        id="work"
        className="scroll-mt-20 border-b border-[rgba(17,24,39,0.12)] bg-[#EFECE6]/55 py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[rgba(17,24,39,0.12)] pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
                03 / Selected Mandates
              </p>
              <h2 className="mt-2 font-editorial text-3xl leading-tight text-[#111827] sm:text-4xl">
                Documented outcomes across Kenya &amp; the EAC.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#4B5563]">
              Illustrative Meridian East Africa showcase mandates demonstrating
              verified KSh recovery, DFI capital structure, and AI operations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {CASE_STUDIES.map((cs) => (
              <article
                key={cs.id}
                className="flex flex-col border border-[rgba(17,24,39,0.14)] bg-white"
              >
                <div className="overflow-hidden border-b border-[rgba(17,24,39,0.12)]">
                  <img
                    src={cs.image}
                    alt={cs.imageAlt}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between text-[11px] tracking-[0.12em] uppercase">
                      <span className="font-tabular text-[#9A7B4F]">
                        {cs.code}
                      </span>
                      <span className="font-tabular text-[#4B5563]">
                        {cs.timeline}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-medium text-[#1B4332]">
                      {cs.client} · {cs.corridor}
                    </p>
                    <h3 className="mt-2 font-editorial text-2xl leading-snug text-[#111827]">
                      {cs.headline}
                    </h3>
                  </div>

                  <div className="mt-6 border-t border-[rgba(17,24,39,0.1)] pt-4">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <p className="font-tabular text-xl font-medium text-[#111827]">
                          {cs.impactMetric}
                        </p>
                        <p className="text-[11px] text-[#4B5563]">
                          {cs.impactLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveBrief(cs)}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-[rgba(17,24,39,0.2)] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#111827] hover:bg-[#111827] hover:text-[#F8F7F4]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Executive Brief
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 04 / INTERACTIVE ENGAGEMENT & ROI SCOPE ESTIMATOR */}
      <section
        id="estimator"
        className="scroll-mt-20 border-b border-[rgba(17,24,39,0.12)] py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 border-b border-[rgba(17,24,39,0.12)] pb-6">
            <p className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
              04 / Engagement &amp; ROI Scope Estimator
            </p>
            <h2 className="mt-2 font-editorial text-3xl leading-tight text-[#111827] sm:text-4xl">
              Model your advisory investment &amp; expected 12-month ROI.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left Controls */}
            <div className="space-y-6 border border-[rgba(17,24,39,0.14)] bg-white p-6 sm:p-8">
              {/* Practice Selection */}
              <div>
                <label className="block font-tabular text-[11px] tracking-[0.14em] text-[#4B5563] uppercase">
                  1. Primary Practice Area
                </label>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {PRACTICE_AREAS.map((p) => {
                    const active = estPracticeId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setEstPracticeId(p.id)}
                        className={`cursor-pointer border p-3 text-left transition-colors ${
                          active
                            ? "border-[#1B4332] bg-[#1B4332] text-[#F8F7F4]"
                            : "border-[rgba(17,24,39,0.16)] bg-[#F8F7F4] text-[#111827] hover:border-[#111827]"
                        }`}
                      >
                        <span className="block font-tabular text-[10px] opacity-75">
                          {p.number} · {p.typicalDuration}
                        </span>
                        <span className="mt-1 block text-xs font-semibold">
                          {p.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Team Size */}
              <div>
                <label className="block font-tabular text-[11px] tracking-[0.14em] text-[#4B5563] uppercase">
                  2. Organization Headcount
                </label>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(["10–50", "50–250", "250+"] as TeamSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setEstTeamSize(sz)}
                      className={`cursor-pointer border py-2.5 font-tabular text-xs font-medium transition-colors ${
                        estTeamSize === sz
                          ? "border-[#111827] bg-[#111827] text-[#F8F7F4]"
                          : "border-[rgba(17,24,39,0.16)] bg-[#F8F7F4] text-[#111827] hover:border-[#111827]"
                      }`}
                    >
                      {sz} staff
                    </button>
                  ))}
                </div>
              </div>

              {/* Urgency / Timeline */}
              <div>
                <label className="block font-tabular text-[11px] tracking-[0.14em] text-[#4B5563] uppercase">
                  3. Delivery Cadence
                </label>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { id: "standard" as UrgencyLevel, label: "Standard", sub: "6–10 weeks" },
                    { id: "accelerated" as UrgencyLevel, label: "Accelerated", sub: "4–6 weeks" },
                    { id: "urgent" as UrgencyLevel, label: "Board-Urgent", sub: "2–3 week sprint" },
                  ].map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setEstUrgency(u.id)}
                      className={`cursor-pointer border px-3 py-2.5 text-left transition-colors ${
                        estUrgency === u.id
                          ? "border-[#111827] bg-[#111827] text-[#F8F7F4]"
                          : "border-[rgba(17,24,39,0.16)] bg-[#F8F7F4] text-[#111827] hover:border-[#111827]"
                      }`}
                    >
                      <span className="block text-xs font-semibold">{u.label}</span>
                      <span className="block font-tabular text-[10px] opacity-75">
                        {u.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional AI Operations Retainer */}
              <div className="flex items-start justify-between gap-4 border-t border-[rgba(17,24,39,0.12)] pt-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#9A7B4F]" />
                    <span className="text-xs font-semibold text-[#111827]">
                      Include AI Operations &amp; n8n Workflow Retainer
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                    Adds 24/7 AI client triage, automated KRA/M-Pesa ledger
                    reconciliation workflows, and monthly partner optimization.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={estAiRetainer}
                  onClick={() => setEstAiRetainer((v) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border transition-colors ${
                    estAiRetainer
                      ? "border-[#1B4332] bg-[#1B4332]"
                      : "border-[rgba(17,24,39,0.25)] bg-[#EFECE6]"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 bg-white transition-transform ${
                      estAiRetainer ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Right Executive Ledger Output */}
            <div className="flex flex-col justify-between border border-[#111827] bg-[#111827] p-6 text-[#F8F7F4] sm:p-8">
              <div>
                <p className="font-tabular text-[11px] tracking-[0.16em] text-[#C4A46F] uppercase">
                  Indicative Mandate Estimate
                </p>
                <p className="mt-2 font-editorial text-2xl text-white">
                  {estimate.practiceTitle}
                </p>

                <div className="mt-5 border-y border-white/15 py-5">
                  <p className="text-[11px] tracking-[0.12em] text-white/60 uppercase">
                    Estimated One-Time Mandate Fee
                  </p>
                  <p className="mt-1 font-tabular text-2xl font-medium text-[#F8F7F4] sm:text-3xl">
                    {formatKsh(estimate.minKsh)} – {formatKsh(estimate.maxKsh)}
                  </p>
                  <p className="mt-1 font-tabular text-xs text-[#C4A46F]">
                    Approx. USD {estimate.minUsd.toLocaleString()} – USD{" "}
                    {estimate.maxUsd.toLocaleString()} · {estimate.durationLabel}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="border border-white/12 bg-white/5 p-3.5">
                    <p className="text-[10px] tracking-[0.12em] text-white/60 uppercase">
                      Est. 12-Month Value
                    </p>
                    <p className="mt-1 font-tabular text-lg font-medium text-[#6EE7B7]">
                      {formatKsh(estimate.estimatedAnnualRoiKsh)}
                    </p>
                  </div>
                  <div className="border border-white/12 bg-white/5 p-3.5">
                    <p className="text-[10px] tracking-[0.12em] text-white/60 uppercase">
                      AI Retainer (Optional)
                    </p>
                    <p className="mt-1 font-tabular text-lg font-medium text-[#F8F7F4]">
                      {estimate.retainerMonthlyKsh > 0
                        ? `${formatKsh(estimate.retainerMonthlyKsh)}/mo`
                        : "Not included"}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-[10px] tracking-[0.14em] text-white/55 uppercase">
                    Included Deliverables
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {estimate.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs text-white/85"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C4A46F]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={sendEstimateToConsult}
                className="mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#C4A46F] bg-[#1B4332] px-4 py-3 text-xs font-medium tracking-[0.06em] text-[#F8F7F4] uppercase transition-colors hover:bg-[#C4A46F] hover:text-[#111827]"
              >
                Send Scope to Consultation Form
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 05 / CONSULTATION & PROPOSAL INTAKE SCHEDULER */}
      <section
        id="consult"
        className="border-b border-[rgba(17,24,39,0.12)] bg-[#EFECE6]/60 py-14 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.82fr_1.18fr]">
            {/* Left Westlands Desk Info */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
                  05 / Advisory Intake
                </p>
                <h2 className="mt-2 font-editorial text-3xl leading-tight text-[#111827] sm:text-4xl">
                  Schedule a confidential partner discovery call.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
                  Submit your mandate parameters and preferred Nairobi time
                  slot. Every qualified inquiry receives an instant engagement
                  reference, CRM intake logging, and a written scope memo within
                  48 hours.
                </p>

                <div className="mt-8 space-y-4 border-t border-[rgba(17,24,39,0.12)] pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 text-[#1B4332]" />
                    <div>
                      <p className="font-medium text-[#111827]">
                        Delta Corner, 6th Floor
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        Westlands, Nairobi, Kenya
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 text-[#1B4332]" />
                    <div>
                      <p className="font-tabular font-medium text-[#111827]">
                        +254 113 196 070
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        Direct Partner Desk &amp; WhatsApp
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 text-[#1B4332]" />
                    <div>
                      <p className="font-tabular font-medium text-[#111827]">
                        advisory@meridianeastafrica.co.ke
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        Confidential RFP &amp; Board Inquiries
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 text-[#1B4332]" />
                    <div>
                      <p className="font-medium text-[#111827]">
                        Mon – Fri · 8:00 AM – 6:00 PM EAT
                      </p>
                      <p className="text-xs text-[#4B5563]">
                        In-person (Westlands) or encrypted video briefing
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 border border-[rgba(17,24,39,0.14)] bg-white p-5">
                <p className="font-tabular text-[10px] tracking-[0.14em] text-[#9A7B4F] uppercase">
                  Already a Meridian Client?
                </p>
                <p className="mt-1 text-xs text-[#4B5563]">
                  Track live deliverables, view partner notes, or message your
                  Lead Partner directly in the Client Engagement Portal.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Link
                    href="/portal"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] hover:underline"
                  >
                    Open Client Portal
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
                  >
                    Executive CRM Demo
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Intake Form */}
            <div className="border border-[rgba(17,24,39,0.14)] bg-white p-6 sm:p-8">
              {confirmation ? (
                <div className="space-y-5 py-4">
                  <div className="inline-flex items-center gap-2 border border-[#1B4332]/30 bg-[#1B4332]/10 px-3 py-1.5 text-xs font-medium text-[#1B4332]">
                    <CheckCircle2 className="h-4 w-4" />
                    Consultation Logged in Meridian CRM
                  </div>
                  <h3 className="font-editorial text-3xl text-[#111827]">
                    Thank you. Your discovery slot is reserved.
                  </h3>
                  <div className="grid grid-cols-1 gap-3 border-y border-[rgba(17,24,39,0.12)] py-4 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                        Reference ID
                      </p>
                      <p className="mt-0.5 font-tabular text-sm font-semibold text-[#1B4332]">
                        {confirmation.ref_code}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                        Organization
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-[#111827]">
                        {confirmation.company_name}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                        Nairobi Slot
                      </p>
                      <p className="mt-0.5 font-tabular text-sm text-[#111827]">
                        {confirmation.preferred_date} · {confirmation.preferred_slot}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={confirmation.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#1B4332] px-4 py-2.5 text-xs font-medium text-[#F8F7F4] hover:bg-[#111827]"
                    >
                      Confirm Immediately on WhatsApp
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-2 border border-[rgba(17,24,39,0.2)] px-4 py-2.5 text-xs font-medium text-[#111827] hover:bg-[#EFECE6]"
                    >
                      View in Live CRM
                    </Link>
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="cursor-pointer px-3 py-2.5 text-xs text-[#4B5563] underline"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitLead} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Company / Organization *
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Rift Valley Logistics Ltd"
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Executive Contact Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. James Mwangi"
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Work Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.co.ke"
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 7XX XXX XXX"
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Practice Area
                      </label>
                      <select
                        value={practiceArea}
                        onChange={(e) => setPracticeArea(e.target.value)}
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      >
                        {PRACTICE_AREAS.map((p) => (
                          <option key={p.id} value={p.title}>
                            {p.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Indicative Budget Tier (KSh)
                      </label>
                      <select
                        value={budgetTier}
                        onChange={(e) => setBudgetTier(e.target.value)}
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      >
                        {BUDGET_TIERS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Team Size
                      </label>
                      <select
                        value={companySize}
                        onChange={(e) => setCompanySize(e.target.value as TeamSize)}
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      >
                        <option value="10–50">10–50 staff</option>
                        <option value="50–250">50–250 staff</option>
                        <option value="250+">250+ staff</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 font-tabular text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#111827]">
                        Nairobi Time Slot
                      </label>
                      <select
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 font-tabular text-sm text-[#111827] outline-none focus:border-[#1B4332]"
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
                    <label className="mb-1 block text-xs font-medium text-[#111827]">
                      Mandate Brief &amp; Objectives
                    </label>
                    <textarea
                      rows={3}
                      value={brief}
                      onChange={(e) => setBrief(e.target.value)}
                      placeholder="Outline your key regulatory, operational, capital, or EAC expansion goals…"
                      className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
                    />
                  </div>

                  {submitError && (
                    <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[#111827] bg-[#111827] px-5 py-3 text-xs font-medium tracking-[0.06em] text-[#F8F7F4] uppercase transition-colors hover:border-[#1B4332] hover:bg-[#1B4332] disabled:opacity-50"
                  >
                    {submitting
                      ? "Logging Mandate in CRM…"
                      : "Reserve Discovery Consultation"}
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL FOOTER */}
      <footer className="bg-[#111827] py-12 text-[#F8F7F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-white/12 pb-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center border border-[#C4A46F] bg-[#1B4332] font-editorial text-lg text-[#F8F7F4]">
                  M
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase">
                    Meridian East Africa
                  </p>
                  <p className="text-[10px] tracking-[0.14em] text-white/60 uppercase">
                    Corporate Advisory · Regulatory Strategy · AI Operations
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-md text-xs leading-relaxed text-white/70">
                Delta Corner, 6th Floor, Westlands, Nairobi. Serving East
                African SMEs and enterprise groups across Kenya, Uganda, Rwanda,
                Tanzania, and Ethiopia.
              </p>
            </div>
            <div>
              <p className="font-tabular text-[10px] tracking-[0.16em] text-[#C4A46F] uppercase">
                Platform
              </p>
              <ul className="mt-3 space-y-2 text-xs text-white/75">
                <li>
                  <a href="#practices" className="hover:text-white">
                    Practice Areas
                  </a>
                </li>
                <li>
                  <a href="#work" className="hover:text-white">
                    Selected Mandates
                  </a>
                </li>
                <li>
                  <a href="#estimator" className="hover:text-white">
                    Scope Estimator
                  </a>
                </li>
                <li>
                  <Link href="/portal" className="hover:text-white">
                    Client Engagement Portal
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-white">
                    Executive CRM Desk
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent("meridian:open-advisor"))}
                    className="cursor-pointer text-[#C4A46F] hover:text-white"
                  >
                    AI Advisory Desk
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-tabular text-[10px] tracking-[0.16em] text-[#C4A46F] uppercase">
                Direct Desk
              </p>
              <ul className="mt-3 space-y-2 font-tabular text-xs text-white/75">
                <li>+254 113 196 070</li>
                <li>advisory@meridianeastafrica.co.ke</li>
                <li className="pt-1 text-white/50">
                  Nairobi · Mombasa · Kigali · Kampala · Dar · Addis
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-2 text-[11px] text-white/50 sm:flex-row sm:items-center">
            <p>© 2026 Meridian East Africa Advisory Ltd. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#C4A46F]" />
              Flagship Corporate SME Template by{" "}
              <a
                href="https://origin-technologies.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C4A46F] underline underline-offset-2 hover:text-white"
              >
                Origin Technologies
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* EXECUTIVE BRIEF MODAL */}
      {activeBrief && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/55 p-3 backdrop-blur-[2px] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={"Executive brief for " + activeBrief.client}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveBrief(null);
          }}
        >
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden border border-[rgba(17,24,39,0.2)] bg-[#F8F7F4] shadow-2xl">
            {/* Sticky Modal Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[rgba(17,24,39,0.12)] bg-[#F8F7F4] px-5 py-4 sm:px-7">
              <div>
                <p className="font-tabular text-[11px] tracking-[0.14em] text-[#9A7B4F] uppercase">
                  {activeBrief.code} · {activeBrief.sector}
                </p>
                <h3 className="mt-1 font-editorial text-2xl leading-tight text-[#111827] sm:text-3xl">
                  {activeBrief.client}
                </h3>
                <p className="mt-0.5 text-xs text-[#1B4332]">
                  Corridor: {activeBrief.corridor} · Delivered in {activeBrief.timeline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBrief(null)}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[rgba(17,24,39,0.18)] text-[#111827] hover:bg-[#111827] hover:text-white"
                aria-label="Close executive brief"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5">
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {activeBrief.outcomes.map((o) => (
                  <div
                    key={o.label}
                    className="border border-[rgba(17,24,39,0.12)] bg-white p-2.5 sm:p-3"
                  >
                    <p className="font-tabular text-base font-semibold text-[#1B4332] sm:text-lg">
                      {o.value}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#4B5563]">
                      {o.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-tabular text-[10px] tracking-[0.14em] text-[#4B5563] uppercase">
                    Mandate Challenge
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#111827] sm:text-sm">
                    {activeBrief.challenge}
                  </p>
                </div>

                <div>
                  <p className="font-tabular text-[10px] tracking-[0.14em] text-[#4B5563] uppercase">
                    Meridian Intervention
                  </p>
                  <ul className="mt-1.5 space-y-2">
                    {activeBrief.intervention.map((step) => (
                      <li
                        key={step}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#111827]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4332]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <blockquote className="border-l-2 border-[#9A7B4F] bg-white p-3.5 sm:p-4">
                  <p className="font-editorial text-base italic text-[#111827] sm:text-lg">
                    “{activeBrief.quote}”
                  </p>
                  <footer className="mt-1.5 text-xs text-[#4B5563]">
                    — {activeBrief.quoteAuthor}
                  </footer>
                </blockquote>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-[rgba(17,24,39,0.12)] bg-white px-5 py-3.5 sm:px-7">
              <button
                type="button"
                onClick={() => {
                  setActiveBrief(null);
                  document.getElementById("estimator")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="cursor-pointer border border-[rgba(17,24,39,0.2)] bg-[#F8F7F4] px-3.5 py-2 text-xs font-medium text-[#111827] transition-colors hover:border-[#111827]"
              >
                Model Similar Scope
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeBrief.client;
                  setActiveBrief(null);
                  setBrief(
                    "Requesting a confidential briefing modeled on the " + title + " mandate."
                  );
                  document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111827] px-4 py-2 text-xs font-medium text-[#F8F7F4] transition-colors hover:bg-[#1B4332]"
              >
                Request Confidential Briefing
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <AiAdvisor
        onPrefillConsult={handlePrefillFromAdvisor}
        onOpenEstimator={handleOpenEstimator}
      />
    </div>
  );
}
