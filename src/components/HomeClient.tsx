"use client";

import React, { useState, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  MapPin,
  X,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import AiAdvisor from "@/components/AiAdvisor";
import { MobileStickyCta } from "@/components/MobileStickyCta";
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
      <div className="flex h-[360px] flex-col items-center justify-center rounded-[24px] border border-white/10 bg-[#0B0B0D] text-[13px] font-medium text-[#FF4D3F]">
        Loading East Africa Corridor Globe…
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

  // Scope & Fee Estimator state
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

  const activeHub = REGIONAL_HUBS.find((h) => h.id === activeHubId) ?? REGIONAL_HUBS[0];

  // Two-step Consultation Scheduler state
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
  const [consultStep, setConsultStep] = useState<1 | 2>(1);
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    ref_code: string;
    whatsappUrl: string;
    company_name: string;
    preferred_date: string;
    preferred_slot: string;
  } | null>(null);

  const consultRef = useRef<HTMLElement>(null);

  const scrollToConsultWithEstimate = () => {
    const p = PRACTICE_AREAS.find((x) => x.id === estPracticeId);
    if (p) setPracticeArea(p.title);
    setCompanySize(estTeamSize);
    setEstimatedKsh(estimate.minKsh);
    consultRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNextStep = () => {
    if (!companyName.trim() || !contactName.trim() || !email.trim() || !phone.trim()) {
      setStep1Error("Please enter your company, contact name, work email, and phone number.");
      return;
    }
    setStep1Error(null);
    setConsultStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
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
          estimated_ksh: estimatedKsh || estimate.minKsh,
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

  return (
    <div className="min-h-screen bg-[#060607] pb-20 text-white md:pb-0">
      <SiteHeader currentPath="/" />
      <ScrollProgressBar />

      <main>
        {/* HERO — Reference 1 (AgentAI): pitch black, crimson ambient glow, tight sans headline with red highlights, dramatic crimson 3D globe + right glass hub card */}
        <section className="relative overflow-hidden border-b border-white/[0.07] bg-[#060607] pb-16 pt-10 lg:pb-24 lg:pt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/3 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(229,50,42,0.32)_0%,rgba(140,18,16,0.14)_40%,transparent_72%)] blur-2xl"
          />

          <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
              {/* Left Hero Column */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-[11.5px] font-medium text-white/80 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B30]" />
                  <span>East Africa Corporate Advisory</span>
                </div>

                <h1 className="mt-6 font-sans text-[44px] font-medium leading-[0.98] tracking-[-0.04em] text-white sm:text-[62px] lg:text-[72px]">
                  Your Regional
                  <br />
                  <span className="bg-gradient-to-r from-white via-[#FF8A80] to-[#E5322A] bg-clip-text text-transparent">
                    Advisory Desk
                  </span>
                  <br />
                  On Demand
                </h1>

                <p className="mt-5 max-w-[460px] text-[15px] leading-[1.65] text-white/60">
                  Independent tax architecture, KRA & EAC regulatory strategy, and digital operations consulting for East African boards — led from Westlands, Nairobi.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#practice"
                    className="inline-flex min-h-[46px] items-center rounded-full border border-white/15 bg-white/[0.05] px-6 text-[13.5px] font-medium text-white no-underline backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/[0.1]"
                  >
                    Explore Practice
                  </a>
                  <a
                    href="#consult"
                    className="inline-flex min-h-[46px] items-center rounded-full bg-[#E5322A] px-6 text-[13.5px] font-medium text-white no-underline shadow-[0_0_32px_rgba(229,50,42,0.5)] transition-colors hover:bg-[#FF443A]"
                  >
                    Schedule Consultation
                  </a>
                </div>

                {/* Three compact dark glass cards with real Meridian facts (no fake stats) */}
                <div className="mt-10 grid grid-cols-3 gap-3">
                  <div className="rounded-[18px] border border-white/[0.1] bg-white/[0.03] p-4 backdrop-blur-md">
                    <p className="text-[11px] text-white/45">Regional Reach</p>
                    <p className="mt-2 font-sans text-[22px] font-semibold tracking-[-0.03em] text-white sm:text-[26px]">
                      6 Hubs
                    </p>
                    <p className="mt-1 text-[11px] text-white/50">EAC & Horn</p>
                  </div>
                  <div className="rounded-[18px] border border-white/[0.1] bg-white/[0.03] p-4 backdrop-blur-md">
                    <p className="text-[11px] text-white/45">Practices</p>
                    <p className="mt-2 font-sans text-[22px] font-semibold tracking-[-0.03em] text-white sm:text-[26px]">
                      {PRACTICE_AREAS.length} Desks
                    </p>
                    <p className="mt-1 text-[11px] text-white/50">Tax to Strategy</p>
                  </div>
                  <div className="rounded-[18px] border border-[#E5322A]/35 bg-[#E5322A]/[0.08] p-4 backdrop-blur-md">
                    <p className="text-[11px] text-[#FF8A80]">Mandate Pace</p>
                    <p className="mt-2 font-sans text-[22px] font-semibold tracking-[-0.03em] text-white sm:text-[26px]">
                      4–10 wks
                    </p>
                    <p className="mt-1 text-[11px] text-white/60">Board-ready</p>
                  </div>
                </div>
              </div>

              {/* Right Hero Column — Crimson 3D Corridor Globe + Floating Active Hub Card */}
              <div id="corridors" className="lg:col-span-6">
                <div className="relative rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-[#160808]/90 via-[#0B0708]/90 to-[#08080A] p-4 shadow-[0_30px_90px_-20px_rgba(229,50,42,0.28)] sm:p-5">
                  <div className="mb-3 flex items-center justify-between text-[11.5px] text-white/55">
                    <span className="font-medium text-white">East Africa Corridor Network</span>
                    <span className="font-mono text-[#FF5A4E]">01 / 06</span>
                  </div>
                  <div className="h-[340px] w-full overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#070506] sm:h-[380px]">
                    <EastAfricaNetwork3D
                      activeHubId={activeHubId}
                      onSelectHub={setActiveHubId}
                    />
                  </div>
                  <div className="mt-4 flex flex-col justify-between gap-3 rounded-[18px] border border-white/[0.09] bg-white/[0.03] p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#FF5A4E]">
                        {activeHub.name} · {activeHub.country}
                      </p>
                      <p className="mt-1 text-[13.5px] font-medium text-white">
                        {activeHub.role}
                      </p>
                      <p className="mt-0.5 text-[12px] text-white/55">
                        Lead: {activeHub.leadPartner}
                      </p>
                    </div>
                    <a
                      href="#consult"
                      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#E5322A] px-4 py-2 text-[12.5px] font-medium text-white no-underline transition-colors hover:bg-[#FF443A]"
                    >
                      Book a call
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATEMENT PARAGRAPH WITH CRIMSON KEY PHRASES (Reference 1 middle section) */}
        <section className="bg-[#060607] py-16 sm:py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1 text-[12px] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5322A]" />
                  About Meridian
                </span>
              </div>
              <div className="lg:col-span-8">
                <p className="font-sans text-[28px] font-normal leading-[1.2] tracking-[-0.03em] text-white sm:text-[40px]">
                  We{" "}
                  <span className="text-[#E5322A]">structure</span> and advise{" "}
                  <span className="text-[#E5322A]">East African boards</span>{" "}
                  across tax, regulatory compliance, and{" "}
                  <span className="text-[#E5322A]">cross-border expansion</span>{" "}
                  — turning policy friction into operating clarity.
                </p>
              </div>
            </div>

            {/* ROUNDED DARK BENTO GRID (Reference 1) */}
            <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Left Large Rounded Panel with Crimson-Lit Photography */}
              <div className="flex flex-col justify-between rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-[#141418] to-[#0B0B0E] p-6 sm:p-8 lg:col-span-7">
                <div className="text-center">
                  <p className="inline-flex items-center gap-1.5 text-[12px] text-white/55">
                    <MapPin className="h-3.5 w-3.5 text-[#E5322A]" />
                    Delta Corner, Westlands
                  </p>
                  <h2 className="mt-2 font-sans text-[26px] font-medium tracking-[-0.025em] text-white sm:text-[32px]">
                    Based in <span className="text-[#E5322A]">Nairobi, Kenya</span>
                  </h2>
                  <div className="mt-4">
                    <a
                      href="#consult"
                      className="inline-flex items-center rounded-full border border-white/15 bg-black/70 px-5 py-2 text-[12.5px] font-medium text-white no-underline transition-colors hover:border-[#E5322A]"
                    >
                      Start a Mandate
                    </a>
                  </div>
                </div>
                <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-white/[0.08]">
                  <img
                    src="/images/hero-architecture.webp"
                    alt="Westlands Nairobi commercial architecture"
                    className="h-full w-full object-cover brightness-90 contrast-110"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#B91C1C]/55 via-[#E5322A]/25 to-transparent mix-blend-multiply"
                  />
                </div>
              </div>

              {/* Right Stacked Rounded Dark Panels */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="flex-1 rounded-[26px] border border-white/[0.1] bg-[#0D0D10] p-6 sm:p-7">
                  <p className="text-[12.5px] leading-[1.6] text-white/55">
                    Operating across East African trade corridors — from Westlands boardrooms to Mombasa port clearance and Kigali entity setup.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {REGIONAL_HUBS.map((hub) => (
                      <button
                        key={hub.id}
                        type="button"
                        onClick={() => setActiveHubId(hub.id)}
                        className={"rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors " + (hub.id === activeHubId ? "border-[#E5322A] bg-[#E5322A] text-white" : "border-white/12 bg-white/[0.03] text-white/65 hover:border-white/30 hover:text-white")}
                      >
                        {hub.name}
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 rounded-[16px] border border-white/[0.08] bg-white/[0.03] p-4">
                    <p className="text-[12px] font-medium text-[#FF5A4E]">{activeHub.corridorMetric}</p>
                    <p className="mt-1 text-[13px] leading-[1.55] text-white/75">{activeHub.focus}</p>
                  </div>
                </div>

                <div className="rounded-[26px] border border-white/[0.1] bg-[#0D0D10] p-6 sm:p-7">
                  <div className="flex items-start gap-4">
                    <img
                      src="/images/advisory-table.webp"
                      alt="Meridian advisory briefing room"
                      className="h-16 w-16 shrink-0 rounded-[14px] object-cover ring-1 ring-white/10"
                    />
                    <div>
                      <p className="text-[14px] leading-[1.55] text-white/85">
                        “Defensible tax and regulatory architecture should feel quiet — because the hard structuring work is done before the audit.”
                      </p>
                      <p className="mt-2.5 text-[12px] text-white/50">
                        <span className="font-medium text-white">Grace Muthoni, CFA</span> · Nairobi HQ
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* END-TO-END PRACTICE AREAS (Reference 1 bottom dark section with (01) cards & pill tags) */}
        <section id="practice" className="border-t border-white/[0.07] bg-[#0A0A0D] py-16 sm:py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[11.5px] font-semibold text-[#060607]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5322A]" />
                  Practice Areas
                </span>
                <h2 className="mt-5 font-sans text-[34px] font-medium leading-[1.08] tracking-[-0.035em] text-white sm:text-[44px]">
                  End-to-End Advisory Services
                </h2>
                <p className="mt-4 text-[14.5px] leading-[1.65] text-white/55">
                  We turn regulatory complexity and expansion plans into executable mandates — combining board strategy, KRA compliance, and workflow automation.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
                {PRACTICE_AREAS.map((area) => (
                  <article
                    key={area.id}
                    className="flex flex-col justify-between rounded-[24px] border border-white/[0.1] bg-gradient-to-br from-[#15151A] to-[#0B0B0E] p-6 transition-colors hover:border-[#E5322A]/45"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-sans text-[20px] font-medium leading-[1.2] tracking-[-0.02em] text-white">
                          {area.title}
                        </h3>
                        <span className="shrink-0 font-mono text-[12px] text-white/40">
                          ({area.number})
                        </span>
                      </div>
                      <p className="mt-3 text-[13.5px] leading-[1.6] text-white/55">
                        {area.summary}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        {area.deliverables.map((d) => (
                          <span
                            key={d}
                            className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-[11.5px] text-white/75"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-[12.5px]">
                      <span className="text-white/55">{area.typicalDuration}</span>
                      <span className="font-medium text-[#FF5A4E]">{area.startingKsh}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CASE BRIEFS */}
        <section id="cases" className="border-t border-white/[0.07] bg-[#060607] py-16 sm:py-24">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#FF5A4E]">
                  Selected Mandates
                </p>
                <h2 className="mt-2 font-sans text-[32px] font-medium tracking-[-0.03em] text-white sm:text-[40px]">
                  Representative East Africa Briefs
                </h2>
              </div>
              <Link
                href="/portal"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/70 no-underline hover:text-white"
              >
                <span>Open Client Portal</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {CASE_STUDIES.map((cs) => (
                <article
                  key={cs.id}
                  className="flex flex-col justify-between rounded-[24px] border border-white/[0.1] bg-[#0D0D10] p-6"
                >
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF5A4E]">
                      {cs.sector} · {cs.corridor}
                    </p>
                    <h3 className="mt-3 font-sans text-[19px] font-medium leading-[1.25] text-white">
                      {cs.client}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-[1.6] text-white/55">
                      {cs.challenge}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                    <span className="text-[12.5px] font-medium text-white">{cs.impactMetric}</span>
                    <button
                      type="button"
                      onClick={() => setActiveBrief(cs)}
                      className="text-[12.5px] font-medium text-[#FF5A4E] hover:underline"
                    >
                      Read Brief →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE SCOPE & FEE ESTIMATOR + TWO-STEP CONSULTATION SCHEDULER */}
        <section
          id="consult"
          ref={consultRef}
          className="border-t border-white/[0.07] bg-[#0A0A0D] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left 5 cols: Fee Estimator */}
              <div className="rounded-[26px] border border-white/[0.1] bg-[#0D0D10] p-6 sm:p-8 lg:col-span-5">
                <p className="text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#FF5A4E]">
                  Mandate Estimator
                </p>
                <h2 className="mt-2 font-sans text-[26px] font-medium tracking-[-0.025em] text-white">
                  Indicative Advisory Scope
                </h2>

                <div className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="est-practice" className="block text-[12px] font-medium text-white/65">
                      Practice Desk
                    </label>
                    <select
                      id="est-practice"
                      value={estPracticeId}
                      onChange={(e) => setEstPracticeId(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13.5px] text-white outline-none focus:border-[#E5322A]"
                    >
                      {PRACTICE_AREAS.map((p) => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="est-size" className="block text-[12px] font-medium text-white/65">
                        Team Scale
                      </label>
                      <select
                        id="est-size"
                        value={estTeamSize}
                        onChange={(e) => setEstTeamSize(e.target.value as TeamSize)}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-[#060607] px-3 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                      >
                        <option value="10–50">10–50 Staff</option>
                        <option value="50–250">50–250 Staff</option>
                        <option value="250+">250+ Enterprise</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="est-urgency" className="block text-[12px] font-medium text-white/65">
                        Timeline
                      </label>
                      <select
                        id="est-urgency"
                        value={estUrgency}
                        onChange={(e) => setEstUrgency(e.target.value as UrgencyLevel)}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-[#060607] px-3 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                      >
                        <option value="standard">Standard (6–10 wks)</option>
                        <option value="accelerated">Accelerated (3–5 wks)</option>
                        <option value="urgent">Board Deadline (&lt;3 wks)</option>
                      </select>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-[13px] text-white/80">
                    <input
                      type="checkbox"
                      checked={estAiRetainer}
                      onChange={(e) => setEstAiRetainer(e.target.checked)}
                      className="h-4 w-4 accent-[#E5322A]"
                    />
                    <span>Include ongoing AI workflow & reporting retainer</span>
                  </label>

                  <div className="rounded-[18px] border border-[#E5322A]/35 bg-[#E5322A]/[0.08] p-4">
                    <p className="text-[11.5px] text-white/60">Indicative Investment</p>
                    <p className="mt-1 font-sans text-[28px] font-semibold tracking-[-0.03em] text-white">
                      {formatKsh(estimate.minKsh)} – {formatKsh(estimate.maxKsh)}
                    </p>
                    <p className="mt-1 text-[12px] text-white/55">
                      Estimated delivery: {estimate.durationLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={scrollToConsultWithEstimate}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[13px] font-medium text-white transition-colors hover:border-[#E5322A]"
                  >
                    Apply Scope to Consultation →
                  </button>
                </div>
              </div>

              {/* Right 7 cols: Two-step Consultation Form */}
              <div className="rounded-[26px] border border-white/[0.1] bg-[#0D0D10] p-6 sm:p-8 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#FF5A4E]">
                      Partner Briefing
                    </p>
                    <h2 className="mt-1.5 font-sans text-[26px] font-medium tracking-[-0.025em] text-white">
                      Schedule a Consultation
                    </h2>
                  </div>
                  <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11.5px] text-white/70">
                    Step {consultStep} / 2
                  </span>
                </div>

                {confirmation ? (
                  <div className="mt-6 rounded-[20px] border border-[#E5322A]/40 bg-[#E5322A]/[0.08] p-6">
                    <div className="flex items-center gap-2.5 text-[#FF5A4E]">
                      <CheckCircle2 className="h-5 w-5" />
                      <span className="text-[13px] font-semibold">Briefing Request Received</span>
                    </div>
                    <h3 className="mt-3 font-sans text-[22px] font-medium text-white">
                      Reference: {confirmation.ref_code}
                    </h3>
                    <p className="mt-2 text-[13.5px] text-white/70">
                      Booked for {confirmation.company_name} on {confirmation.preferred_date} ({confirmation.preferred_slot}).
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={confirmation.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center rounded-full bg-[#E5322A] px-5 text-[13px] font-medium text-white no-underline hover:bg-[#FF443A]"
                      >
                        Confirm on WhatsApp →
                      </a>
                      <button
                        type="button"
                        onClick={() => { setConfirmation(null); setConsultStep(1); }}
                        className="inline-flex min-h-[42px] items-center rounded-full border border-white/15 px-5 text-[13px] text-white/75 hover:text-white"
                      >
                        New Request
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {consultStep === 1 ? (
                      <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="company_name" className="block text-[12px] font-medium text-white/70">
                              Company / Organisation *
                            </label>
                            <input
                              id="company_name"
                              type="text"
                              required
                              value={companyName}
                              onChange={(e) => setCompanyName(e.target.value)}
                              placeholder="e.g. Rift Valley Logistics Ltd"
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13.5px] text-white outline-none focus:border-[#E5322A]"
                            />
                          </div>
                          <div>
                            <label htmlFor="contact_name" className="block text-[12px] font-medium text-white/70">
                              Your Name *
                            </label>
                            <input
                              id="contact_name"
                              type="text"
                              required
                              value={contactName}
                              onChange={(e) => setContactName(e.target.value)}
                              placeholder="e.g. David Kamau"
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13.5px] text-white outline-none focus:border-[#E5322A]"
                            />
                          </div>
                          <div>
                            <label htmlFor="work_email" className="block text-[12px] font-medium text-white/70">
                              Work Email *
                            </label>
                            <input
                              id="work_email"
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="name@company.co.ke"
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13.5px] text-white outline-none focus:border-[#E5322A]"
                            />
                          </div>
                          <div>
                            <label htmlFor="work_phone" className="block text-[12px] font-medium text-white/70">
                              Phone / WhatsApp *
                            </label>
                            <input
                              id="work_phone"
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+254 7XX XXX XXX"
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13.5px] text-white outline-none focus:border-[#E5322A]"
                            />
                          </div>
                        </div>
                        {step1Error && (
                          <p role="alert" className="text-[12.5px] text-[#FF6B63]">{step1Error}</p>
                        )}
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={handleNextStep}
                            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#E5322A] px-6 text-[13.5px] font-medium text-white shadow-[0_0_28px_rgba(229,50,42,0.45)] transition-colors hover:bg-[#FF443A]"
                          >
                            Continue to Mandate Details →
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="practice_area" className="block text-[12px] font-medium text-white/70">
                              Practice Area
                            </label>
                            <select
                              id="practice_area"
                              value={practiceArea}
                              onChange={(e) => setPracticeArea(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                            >
                              {PRACTICE_AREAS.map((p) => (
                                <option key={p.id} value={p.title}>{p.title}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor="budget_tier" className="block text-[12px] font-medium text-white/70">
                              Budget Tier
                            </label>
                            <select
                              id="budget_tier"
                              value={budgetTier}
                              onChange={(e) => setBudgetTier(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                            >
                              {BUDGET_TIERS.map((tier) => (
                                <option key={tier} value={tier}>{tier}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor="preferred_date" className="block text-[12px] font-medium text-white/70">
                              Preferred Date
                            </label>
                            <input
                              id="preferred_date"
                              type="date"
                              value={preferredDate}
                              onChange={(e) => setPreferredDate(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                            />
                          </div>
                          <div>
                            <label htmlFor="preferred_slot" className="block text-[12px] font-medium text-white/70">
                              Nairobi Time Slot
                            </label>
                            <select
                              id="preferred_slot"
                              value={preferredSlot}
                              onChange={(e) => setPreferredSlot(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                            >
                              {NAIROBI_SLOTS.map((slot) => (
                                <option key={slot} value={slot}>{slot}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label htmlFor="brief" className="block text-[12px] font-medium text-white/70">
                            Mandate Brief (optional)
                          </label>
                          <textarea
                            id="brief"
                            rows={3}
                            value={brief}
                            onChange={(e) => setBrief(e.target.value)}
                            placeholder="Key entities, markets, or compliance deadlines..."
                            className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#060607] px-3.5 py-2.5 text-[13px] text-white outline-none focus:border-[#E5322A]"
                          />
                        </div>
                        {submitError && (
                          <p role="alert" className="text-[12.5px] text-[#FF6B63]">{submitError}</p>
                        )}
                        <div className="flex flex-wrap gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setConsultStep(1)}
                            className="inline-flex min-h-[46px] items-center rounded-full border border-white/15 px-5 text-[13px] text-white/75 hover:text-white"
                          >
                            ← Back
                          </button>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full bg-[#E5322A] px-6 text-[13.5px] font-medium text-white shadow-[0_0_28px_rgba(229,50,42,0.45)] transition-colors hover:bg-[#FF443A] disabled:opacity-50"
                          >
                            {submitting ? "Submitting…" : "Confirm Partner Briefing"}
                          </button>
                        </div>
                      </>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#060607] py-10 text-[12.5px] text-white/45">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>Meridian East Africa · Delta Corner, Westlands, Nairobi</p>
          <div className="flex items-center gap-5">
            <Link href="/portal" className="text-white/60 no-underline hover:text-white">Client Portal</Link>
            <Link href="/admin" className="text-white/60 no-underline hover:text-white">Partner Desk</Link>
          </div>
        </div>
      </footer>

      {/* Case Brief Modal */}
      {activeBrief && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveBrief(null)}
        >
          <div
            className="w-full max-w-lg rounded-[24px] border border-white/15 bg-[#0F0F13] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF5A4E]">
                  {activeBrief.sector} · {activeBrief.corridor}
                </p>
                <h3 className="mt-2 font-sans text-[22px] font-medium text-white">
                  {activeBrief.client}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close brief"
                onClick={() => setActiveBrief(null)}
                className="rounded-full border border-white/15 p-1.5 text-white/70 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-[13.5px] leading-[1.6] text-white/70">{activeBrief.challenge}</p>
            <p className="mt-3 text-[13.5px] leading-[1.6] text-white/85">{activeBrief.headline}</p>
            <ul className="mt-4 space-y-2">
              {activeBrief.outcomes.map((o) => (
                <li key={o.label} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[13px]">
                  <span className="text-white/70">{o.label}</span>
                  <span className="font-medium text-[#FF5A4E]">{o.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <AiAdvisor onPrefillConsult={(p) => { if (p) setPracticeArea(p); consultRef.current?.scrollIntoView({ behavior: "smooth" }); }} onOpenEstimator={() => consultRef.current?.scrollIntoView({ behavior: "smooth" })} />
      <MobileStickyCta />
    </div>
  );
}