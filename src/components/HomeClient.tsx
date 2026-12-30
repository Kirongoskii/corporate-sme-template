"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowUpRight,

  CheckCircle2,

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

  const label = "block text-[13px] font-medium text-[#3E4642]";
  const field =
    "mt-1.5 w-full rounded-none border border-[#CFC8B8] bg-[#FBFAF6] px-3.5 py-2.5 text-[14.5px] text-[#17201C] outline-none transition-colors focus:border-[#1E3A34] focus:ring-1 focus:ring-[#1E3A34]";
  const btnPrimary =
    "inline-flex min-h-[48px] items-center justify-center rounded-none bg-[#1E3A34] px-7 text-[14.5px] font-medium text-[#F6F3EC] no-underline transition-colors hover:bg-[#2C5148] disabled:opacity-50";
  const btnOutline =
    "inline-flex min-h-[48px] items-center justify-center rounded-none border border-[#1E3A34] px-7 text-[14.5px] font-medium text-[#1E3A34] no-underline transition-colors hover:bg-[#1E3A34] hover:text-[#F6F3EC]";
  const linkArrow =
    "group inline-flex items-center gap-2 text-[14.5px] font-medium text-[#1E3A34] no-underline";

  return (
    <div className="min-h-screen bg-[#F6F3EC] pb-20 text-[#17201C] md:pb-0">
      <SiteHeader currentPath="/" />
      <ScrollProgressBar />

      <main>
        {/* HERO */}
        <section className="border-b border-[#DCD6C8]">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-center px-5 pb-12 pt-12 sm:px-8 lg:col-span-6 lg:py-24 lg:pl-10 lg:pr-14">
              <p className="text-[14px] text-[#5B635E]">
                Corporate &amp; regulatory advisory <span className="mx-2 text-[#A39C8C]">/</span> Nairobi
              </p>
              <h1 className="mt-6 font-serif text-[46px] font-normal leading-[1.02] tracking-[-0.015em] text-[#17201C] sm:text-[64px] lg:text-[76px]">
                Clear counsel for East African boards.
              </h1>
              <p className="mt-7 max-w-[480px] text-[17px] leading-[1.65] text-[#3E4642]">
                Independent tax architecture, KRA &amp; EAC regulatory strategy, and digital operations consulting for East African boards, led from Westlands, Nairobi.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a href="#consult" className={btnPrimary}>
                  Schedule a consultation
                </a>
                <a href="#practice" className={linkArrow}>
                  <span className="border-b border-[#1E3A34]/40 pb-0.5 group-hover:border-[#1E3A34]">Our practice areas</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <figure className="relative m-0 lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[640px]">
                <img
                  src="/images/nairobi-skyline.webp"
                  alt="The Nairobi skyline, with the Times Tower and surrounding high-rises, under heavy cloud"
                  className="absolute inset-0 h-full w-full object-cover object-[55%_60%]"
                  fetchPriority="high"
                />
              </div>
              <figcaption className="absolute bottom-0 left-0 bg-[#F6F3EC] px-4 py-2.5 text-[12.5px] text-[#3E4642]">
                Nairobi, Kenya
              </figcaption>
            </figure>
          </div>
        </section>

        {/* THE FIRM */}
        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <p className="border-t border-[#17201C] pt-3 text-[14px] font-medium text-[#17201C]">The firm</p>
              </div>
              <div className="lg:col-span-9">
                <p className="max-w-[900px] font-serif text-[30px] font-normal leading-[1.22] tracking-[-0.005em] text-[#17201C] sm:text-[40px] lg:text-[44px]">
                  We structure and advise East African boards across tax, regulatory compliance, and cross-border expansion, turning policy friction into operating clarity.
                </p>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-10 sm:mt-20 lg:grid-cols-12 lg:gap-14">
              <figure className="m-0 lg:col-span-7">
                <div className="relative aspect-[3/2] w-full overflow-hidden">
                  <img
                    src="/images/advisory-meeting.webp"
                    alt="Two advisers talking through documents and laptops across a meeting table"
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </figure>
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <h2 className="font-serif text-[28px] font-normal leading-[1.15] text-[#17201C] sm:text-[32px]">
                    Based in Nairobi, working across the region
                  </h2>
                  <p className="mt-5 text-[16px] leading-[1.7] text-[#3E4642]">
                    Operating across East African trade corridors, from Westlands boardrooms to Mombasa port clearance and Kigali entity setup.
                  </p>
                  <dl className="mt-8 border-t border-[#DCD6C8] text-[15px]">
                    <div className="flex justify-between gap-6 border-b border-[#DCD6C8] py-3.5">
                      <dt className="text-[#5B635E]">Office</dt>
                      <dd className="m-0 text-right text-[#17201C]">Delta Corner, Westlands, Nairobi</dd>
                    </div>
                    <div className="flex justify-between gap-6 border-b border-[#DCD6C8] py-3.5">
                      <dt className="text-[#5B635E]">Regional desks</dt>
                      <dd className="m-0 text-right text-[#17201C]">Kenya, Uganda, Rwanda, Tanzania, Ethiopia</dd>
                    </div>
                  </dl>
                </div>
                <a href="#consult" className={linkArrow + " mt-8"}>
                  <span className="border-b border-[#1E3A34]/40 pb-0.5 group-hover:border-[#1E3A34]">Start a mandate</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* PRACTICE AREAS */}
        <section id="practice" className="border-t border-[#DCD6C8] bg-[#EFEBE1] py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="border-t border-[#17201C] pt-3 text-[14px] font-medium text-[#17201C]">Practice areas</p>
                <h2 className="mt-6 font-serif text-[36px] font-normal leading-[1.08] text-[#17201C] sm:text-[46px]">
                  What we advise on
                </h2>
                <p className="mt-5 max-w-[380px] text-[16px] leading-[1.7] text-[#3E4642]">
                  We turn regulatory complexity and expansion plans into executable mandates, combining board strategy, KRA compliance, and workflow automation.
                </p>
              </div>

              <div className="lg:col-span-8">
                <div className="border-t border-[#17201C]">
                  {PRACTICE_AREAS.map((area) => (
                    <article
                      key={area.id}
                      className="grid grid-cols-1 gap-5 border-b border-[#CFC8B8] py-8 sm:py-10 md:grid-cols-12 md:gap-8"
                    >
                      <div className="md:col-span-5">
                        <h3 className="font-serif text-[26px] font-normal leading-[1.15] text-[#17201C] sm:text-[28px]">
                          {area.title}
                        </h3>
                        <p className="mt-4 text-[14px] text-[#5B635E]">
                          {area.typicalDuration}
                          <span className="mx-2 text-[#A39C8C]">·</span>
                          <span className="text-[#17201C]">{area.startingKsh}</span>
                        </p>
                      </div>
                      <div className="md:col-span-7">
                        <p className="text-[15.5px] leading-[1.7] text-[#3E4642]">{area.summary}</p>
                        <ul className="mt-5 space-y-2 text-[14.5px] leading-[1.55] text-[#17201C]">
                          {area.deliverables.map((d) => (
                            <li key={d} className="flex gap-3">
                              <span aria-hidden="true" className="mt-[11px] h-px w-4 shrink-0 bg-[#8C8574]" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* REGIONAL DESKS */}
        <section id="corridors" className="bg-[#17201C] py-20 text-[#F6F3EC] sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="border-t border-[#F6F3EC]/70 pt-3 text-[14px] font-medium">Regional desks</p>
                <h2 className="mt-6 font-serif text-[36px] font-normal leading-[1.08] sm:text-[46px]">
                  Across East Africa and the Horn
                </h2>
                <p className="mt-5 max-w-[360px] text-[16px] leading-[1.7] text-[#F6F3EC]/70">
                  Select a city to see the focus of our work there and the partner who leads it.
                </p>
              </div>

              <div className="lg:col-span-8">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
                  <ul className="m-0 list-none border-t border-[#F6F3EC]/60 p-0 md:col-span-5" role="tablist" aria-label="Regional desks">
                    {REGIONAL_HUBS.map((hub) => {
                      const active = hub.id === activeHubId;
                      return (
                        <li key={hub.id} className="border-b border-[#F6F3EC]/15">
                          <button
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveHubId(hub.id)}
                            className={"flex w-full items-baseline justify-between gap-4 py-4 text-left transition-colors " + (active ? "text-[#F6F3EC]" : "text-[#F6F3EC]/55 hover:text-[#F6F3EC]")}
                          >
                            <span className="font-serif text-[24px] leading-none sm:text-[26px]">{hub.name}</span>
                            <span className="text-[13px]">{hub.country}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="md:col-span-7 md:border-l md:border-[#F6F3EC]/15 md:pl-10" role="tabpanel" aria-live="polite">
                    <p className="text-[14px] text-[#C9B58A]">
                      {activeHub.name} <span className="mx-1.5 text-[#F6F3EC]/40">/</span> {activeHub.country}
                    </p>
                    <h3 className="mt-3 font-serif text-[30px] font-normal leading-[1.12] sm:text-[34px]">
                      {activeHub.role}
                    </h3>
                    <p className="mt-5 text-[16px] leading-[1.7] text-[#F6F3EC]/80">{activeHub.focus}</p>
                    <dl className="mt-8 border-t border-[#F6F3EC]/20 text-[15px]">
                      <div className="flex justify-between gap-6 border-b border-[#F6F3EC]/15 py-3.5">
                        <dt className="text-[#F6F3EC]/60">Lead partner</dt>
                        <dd className="m-0 text-right">{activeHub.leadPartner}</dd>
                      </div>
                      <div className="flex justify-between gap-6 border-b border-[#F6F3EC]/15 py-3.5">
                        <dt className="text-[#F6F3EC]/60">Corridor</dt>
                        <dd className="m-0 text-right">{activeHub.corridorMetric}</dd>
                      </div>
                    </dl>
                    <a
                      href="#consult"
                      className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-none border border-[#F6F3EC]/60 px-7 text-[14.5px] font-medium text-[#F6F3EC] no-underline transition-colors hover:bg-[#F6F3EC] hover:text-[#17201C]"
                    >
                      Discuss a mandate here
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ILLUSTRATIVE BRIEFS */}
        <section id="cases" className="py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="border-t border-[#17201C] pt-3 text-[14px] font-medium text-[#17201C]">Illustrative briefs</p>
                <h2 className="mt-6 font-serif text-[36px] font-normal leading-[1.08] text-[#17201C] sm:text-[46px]">
                  How a mandate typically unfolds
                </h2>
                <p className="mt-5 max-w-[360px] text-[16px] leading-[1.7] text-[#3E4642]">
                  Sample scenarios written for this demonstration site. They are not records of client work.
                </p>
                <Link href="/portal" className={linkArrow + " mt-7"}>
                  <span className="border-b border-[#1E3A34]/40 pb-0.5 group-hover:border-[#1E3A34]">Open the client portal</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="lg:col-span-8">
                <div className="border-t border-[#17201C]">
                  {CASE_STUDIES.map((cs) => (
                    <article key={cs.id} className="grid grid-cols-1 gap-4 border-b border-[#CFC8B8] py-8 md:grid-cols-12 md:gap-8">
                      <div className="md:col-span-4">
                        <p className="text-[14px] leading-[1.5] text-[#5B635E]">{cs.sector}</p>
                        <p className="mt-1 text-[14px] text-[#5B635E]">{cs.corridor}</p>
                      </div>
                      <div className="md:col-span-8">
                        <h3 className="font-serif text-[25px] font-normal leading-[1.18] text-[#17201C]">{cs.client}</h3>
                        <p className="mt-3 text-[15.5px] leading-[1.7] text-[#3E4642]">{cs.challenge}</p>
                        <button
                          type="button"
                          onClick={() => setActiveBrief(cs)}
                          className={linkArrow + " mt-4"}
                        >
                          <span className="border-b border-[#1E3A34]/40 pb-0.5 group-hover:border-[#1E3A34]">Read the brief</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ESTIMATOR + CONSULTATION */}
        <section
          id="consult"
          ref={consultRef}
          className="scroll-mt-20 border-t border-[#DCD6C8] bg-[#EFEBE1] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="border-t border-[#17201C] pt-3 text-[14px] font-medium text-[#17201C]">Consultation</p>
                <h2 className="mt-6 font-serif text-[36px] font-normal leading-[1.08] text-[#17201C] sm:text-[46px]">
                  Scope your mandate and book a partner briefing
                </h2>
                <p className="mt-5 max-w-[360px] text-[16px] leading-[1.7] text-[#3E4642]">
                  Use the estimator for an indicative range, then send your details. A partner confirms the scope before any engagement begins.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:col-span-8">
                {/* Fee Estimator */}
                <div className="border border-[#D6CFC0] bg-[#F6F3EC] p-6 sm:p-8">
                  <h3 className="font-serif text-[26px] font-normal leading-[1.15] text-[#17201C]">
                    Indicative advisory scope
                  </h3>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label htmlFor="est-practice" className={label}>Practice desk</label>
                      <select
                        id="est-practice"
                        value={estPracticeId}
                        onChange={(e) => setEstPracticeId(e.target.value)}
                        className={field}
                      >
                        {PRACTICE_AREAS.map((p) => (
                          <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="est-size" className={label}>Team scale</label>
                        <select
                          id="est-size"
                          value={estTeamSize}
                          onChange={(e) => setEstTeamSize(e.target.value as TeamSize)}
                          className={field}
                        >
                          <option value="10–50">10–50 Staff</option>
                          <option value="50–250">50–250 Staff</option>
                          <option value="250+">250+ Enterprise</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="est-urgency" className={label}>Timeline</label>
                        <select
                          id="est-urgency"
                          value={estUrgency}
                          onChange={(e) => setEstUrgency(e.target.value as UrgencyLevel)}
                          className={field}
                        >
                          <option value="standard">Standard (6–10 wks)</option>
                          <option value="accelerated">Accelerated (3–5 wks)</option>
                          <option value="urgent">Board Deadline (&lt;3 wks)</option>
                        </select>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-[1.5] text-[#17201C]">
                      <input
                        type="checkbox"
                        checked={estAiRetainer}
                        onChange={(e) => setEstAiRetainer(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded-none accent-[#1E3A34]"
                      />
                      <span>Include ongoing AI workflow &amp; reporting retainer</span>
                    </label>

                    <div className="border-t border-[#17201C] pt-5" aria-live="polite">
                      <p className="text-[13.5px] text-[#5B635E]">Indicative investment</p>
                      <p className="mt-1.5 font-serif text-[28px] leading-[1.15] text-[#17201C] sm:text-[30px]">
                        {formatKsh(estimate.minKsh)} – {formatKsh(estimate.maxKsh)}
                      </p>
                      <p className="mt-2 text-[14px] text-[#5B635E]">
                        Estimated delivery: {estimate.durationLabel}
                      </p>
                    </div>

                    <button type="button" onClick={scrollToConsultWithEstimate} className={btnOutline + " w-full"}>
                      Use this scope in the form
                    </button>
                  </div>
                </div>

                {/* Two-step Consultation Form */}
                <div className="border border-[#D6CFC0] bg-[#F6F3EC] p-6 sm:p-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-[26px] font-normal leading-[1.15] text-[#17201C]">
                      Schedule a consultation
                    </h3>
                    <span className="shrink-0 text-[13.5px] text-[#5B635E]">Step {consultStep} of 2</span>
                  </div>

                  {confirmation ? (
                    <div className="mt-6 border-t border-[#17201C] pt-6">
                      <div className="flex items-center gap-2.5 text-[#1E3A34]">
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        <span className="text-[14px] font-medium">Briefing request received</span>
                      </div>
                      <p className="mt-3 font-serif text-[26px] text-[#17201C]">
                        Reference: {confirmation.ref_code}
                      </p>
                      <p className="mt-2 text-[15px] text-[#3E4642]">
                        Booked for {confirmation.company_name} on {confirmation.preferred_date} ({confirmation.preferred_slot}).
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <a href={confirmation.whatsappUrl} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                          Confirm on WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => { setConfirmation(null); setConsultStep(1); }}
                          className={btnOutline}
                        >
                          New request
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                      {consultStep === 1 ? (
                        <>
                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                              <label htmlFor="company_name" className={label}>Company / Organisation *</label>
                              <input
                                id="company_name"
                                type="text"
                                required
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                placeholder="e.g. Rift Valley Logistics Ltd"
                                className={field}
                              />
                            </div>
                            <div>
                              <label htmlFor="contact_name" className={label}>Your Name *</label>
                              <input
                                id="contact_name"
                                type="text"
                                required
                                value={contactName}
                                onChange={(e) => setContactName(e.target.value)}
                                placeholder="e.g. David Kamau"
                                className={field}
                              />
                            </div>
                            <div>
                              <label htmlFor="work_email" className={label}>Work Email *</label>
                              <input
                                id="work_email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@company.co.ke"
                                className={field}
                              />
                            </div>
                            <div>
                              <label htmlFor="work_phone" className={label}>Phone / WhatsApp *</label>
                              <input
                                id="work_phone"
                                type="tel"
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+254 7XX XXX XXX"
                                className={field}
                              />
                            </div>
                          </div>
                          {step1Error && (
                            <p role="alert" className="text-[13.5px] text-[#8E2F2A]">{step1Error}</p>
                          )}
                          <div className="pt-1">
                            <button type="button" onClick={handleNextStep} className={btnPrimary + " w-full sm:w-auto"}>
                              Continue to mandate details
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                              <label htmlFor="practice_area" className={label}>Practice Area</label>
                              <select
                                id="practice_area"
                                value={practiceArea}
                                onChange={(e) => setPracticeArea(e.target.value)}
                                className={field}
                              >
                                {PRACTICE_AREAS.map((p) => (
                                  <option key={p.id} value={p.title}>{p.title}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label htmlFor="budget_tier" className={label}>Budget Tier</label>
                              <select
                                id="budget_tier"
                                value={budgetTier}
                                onChange={(e) => setBudgetTier(e.target.value)}
                                className={field}
                              >
                                {BUDGET_TIERS.map((tier) => (
                                  <option key={tier} value={tier}>{tier}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label htmlFor="preferred_date" className={label}>Preferred Date</label>
                              <input
                                id="preferred_date"
                                type="date"
                                value={preferredDate}
                                onChange={(e) => setPreferredDate(e.target.value)}
                                className={field}
                              />
                            </div>
                            <div>
                              <label htmlFor="preferred_slot" className={label}>Nairobi Time Slot</label>
                              <select
                                id="preferred_slot"
                                value={preferredSlot}
                                onChange={(e) => setPreferredSlot(e.target.value)}
                                className={field}
                              >
                                {NAIROBI_SLOTS.map((slot) => (
                                  <option key={slot} value={slot}>{slot}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div>
                            <label htmlFor="brief" className={label}>Mandate Brief (optional)</label>
                            <textarea
                              id="brief"
                              rows={3}
                              value={brief}
                              onChange={(e) => setBrief(e.target.value)}
                              placeholder="Key entities, markets, or compliance deadlines..."
                              className={field}
                            />
                          </div>
                          {submitError && (
                            <p role="alert" className="text-[13.5px] text-[#8E2F2A]">{submitError}</p>
                          )}
                          <div className="flex flex-wrap gap-3 pt-1">
                            <button type="button" onClick={() => setConsultStep(1)} className={btnOutline}>
                              Back
                            </button>
                            <button type="submit" disabled={submitting} className={btnPrimary + " flex-1"}>
                              {submitting ? "Submitting…" : "Confirm partner briefing"}
                            </button>
                          </div>
                        </>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#17201C] py-14 text-[#F6F3EC]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-10 border-b border-[#F6F3EC]/15 pb-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-serif text-[30px] leading-none">Meridian East Africa</p>
              <p className="mt-4 max-w-[380px] text-[15px] leading-[1.65] text-[#F6F3EC]/70">
                Corporate &amp; regulatory advisory, led from Delta Corner, Westlands, Nairobi.
              </p>
            </div>
            <div className="md:col-span-3">
              <p className="text-[13.5px] text-[#F6F3EC]/55">Explore</p>
              <ul className="m-0 mt-3 list-none space-y-2 p-0 text-[15px]">
                <li><a href="#practice" className="text-[#F6F3EC]/85 no-underline hover:text-white">Practice areas</a></li>
                <li><a href="#corridors" className="text-[#F6F3EC]/85 no-underline hover:text-white">Regional desks</a></li>
                <li><a href="#cases" className="text-[#F6F3EC]/85 no-underline hover:text-white">Illustrative briefs</a></li>
                <li><a href="#consult" className="text-[#F6F3EC]/85 no-underline hover:text-white">Consultation</a></li>
              </ul>
            </div>
            <div className="md:col-span-3">
              <p className="text-[13.5px] text-[#F6F3EC]/55">Clients &amp; partners</p>
              <ul className="m-0 mt-3 list-none space-y-2 p-0 text-[15px]">
                <li><Link href="/portal" className="text-[#F6F3EC]/85 no-underline hover:text-white">Client Portal</Link></li>
                <li><Link href="/admin" className="text-[#F6F3EC]/85 no-underline hover:text-white">Partner Desk</Link></li>
              </ul>
            </div>
          </div>
          <p className="pt-6 text-[13px] text-[#F6F3EC]/50">
            Demonstration website. Briefs shown here are illustrative scenarios.
          </p>
        </div>
      </footer>

      {/* Case Brief Modal */}
      {activeBrief && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeBrief.client}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17201C]/70 p-4"
          onClick={() => setActiveBrief(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-none bg-[#F6F3EC] p-6 text-[#17201C] shadow-2xl sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13.5px] text-[#5B635E]">
                  Illustrative brief <span className="mx-1.5 text-[#A39C8C]">/</span> {activeBrief.sector}
                </p>
                <h3 className="mt-2 font-serif text-[28px] font-normal leading-[1.15] text-[#17201C]">
                  {activeBrief.client}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close brief"
                onClick={() => setActiveBrief(null)}
                className="rounded-none border border-[#CFC8B8] p-2 text-[#3E4642] hover:text-[#17201C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-5 text-[15px] leading-[1.7] text-[#3E4642]">{activeBrief.challenge}</p>
            <p className="mt-6 text-[13.5px] font-medium text-[#17201C]">Approach</p>
            <ul className="mt-3 space-y-2.5 text-[15px] leading-[1.6] text-[#17201C]">
              {activeBrief.intervention.map((step) => (
                <li key={step} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[12px] h-px w-4 shrink-0 bg-[#8C8574]" />
                  <span>{step}</span>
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
