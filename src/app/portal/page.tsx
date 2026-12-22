"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Circle,
  Send,
  Search,
  User,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import type { CorporateProject } from "@/lib/meridian-data";

const DEMO_CODES = [
  { code: "MEA-2026-001", label: "Rift Valley Agro" },
  { code: "MEA-2026-002", label: "Mombasa Cold-Chain" },
  { code: "MEA-2026-003", label: "Kilimani FinTech" },
];

function PortalContent() {
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get("code") || "MEA-2026-001").toUpperCase();

  const [codeInput, setCodeInput] = useState(initialCode);
  const [project, setProject] = useState<CorporateProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [senderName, setSenderName] = useState("");
  const [messageText, setMessageText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgSuccess, setMsgSuccess] = useState(false);

  const fetchProject = useCallback(async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(clean)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setProject(null);
        setError(data.error || "Engagement not found.");
      } else {
        setProject(data.project);
      }
    } catch {
      setError("Failed to connect to Meridian Portal.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProject(initialCode);
  }, [initialCode, fetchProject]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProject(codeInput);
  };

  const handleSendPartnerNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !messageText.trim()) return;
    setSendingMsg(true);
    setMsgSuccess(false);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(project.code)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            newMessage: {
              sender: senderName.trim() || `${project.client_name} Executive`,
              role: "Client",
              text: messageText.trim(),
            },
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.project) {
        setProject(data.project);
        setMessageText("");
        setMsgSuccess(true);
      }
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Portal Lookup Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[rgba(17,24,39,0.12)] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
            Live Client Engagement Portal
          </p>
          <h1 className="mt-1.5 font-editorial text-3xl text-[#111827] sm:text-4xl">
            Mandate Tracker &amp; Partner Desk
          </h1>
        </div>

        <form onSubmit={handleLookup} className="flex w-full max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="Enter engagement code (e.g. MEA-2026-001)"
              className="w-full border border-[rgba(17,24,39,0.2)] bg-white py-2.5 pr-3 pl-9 font-tabular text-xs text-[#111827] outline-none focus:border-[#1B4332]"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer bg-[#111827] px-4 py-2.5 text-xs font-medium text-[#F8F7F4] hover:bg-[#1B4332]"
          >
            Load
          </button>
        </form>
      </div>

      {/* Demo Engagement Chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] tracking-[0.12em] text-[#4B5563] uppercase">
          Demo Mandates:
        </span>
        {DEMO_CODES.map((d) => {
          const active = project?.code === d.code;
          return (
            <button
              key={d.code}
              type="button"
              onClick={() => {
                setCodeInput(d.code);
                fetchProject(d.code);
              }}
              className={`cursor-pointer border px-3 py-1 font-tabular text-xs transition-colors ${
                active
                  ? "border-[#1B4332] bg-[#1B4332] text-[#F8F7F4]"
                  : "border-[rgba(17,24,39,0.18)] bg-white text-[#111827] hover:border-[#111827]"
              }`}
            >
              {d.code} · {d.label}
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="mt-8 border border-[rgba(17,24,39,0.12)] bg-white p-8 text-sm text-[#4B5563]">
          Loading engagement ledger from Supabase…
        </div>
      )}

      {error && !loading && (
        <div className="mt-8 border border-red-300 bg-red-50 p-6 text-sm text-red-900">
          {error}
        </div>
      )}

      {project && !loading && (
        <div className="mt-6 space-y-6">
          {/* Executive Status Banner */}
          <div className="grid grid-cols-1 gap-6 border border-[rgba(17,24,39,0.14)] bg-white p-6 lg:grid-cols-[1.4fr_0.6fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-tabular border border-[#1B4332]/30 bg-[#1B4332]/10 px-2.5 py-0.5 text-xs font-medium text-[#1B4332]">
                  {project.code}
                </span>
                <span className="font-tabular border border-[#9A7B4F]/40 bg-[#F8F7F4] px-2.5 py-0.5 text-xs text-[#9A7B4F]">
                  {project.status}
                </span>
                <span className="text-xs text-[#4B5563]">
                  {project.practice_area}
                </span>
              </div>

              <h2 className="mt-3 font-editorial text-2xl text-[#111827] sm:text-3xl">
                {project.client_name} — {project.engagement_title}
              </h2>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111827]">
                    Overall Mandate Completion
                  </span>
                  <span className="font-tabular font-semibold text-[#1B4332]">
                    {project.progress_pct}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full bg-[#EFECE6]">
                  <div
                    className="h-full bg-[#1B4332] transition-all duration-500"
                    style={{ width: `${project.progress_pct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-[rgba(17,24,39,0.12)] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 text-[#9A7B4F]" />
                <div>
                  <p className="text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                    Lead Partner
                  </p>
                  <p className="text-sm font-semibold text-[#111827]">
                    {project.lead_partner}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 text-[#9A7B4F]" />
                <div>
                  <p className="text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                    Next Milestone
                  </p>
                  <p className="text-sm font-medium text-[#111827]">
                    {project.next_milestone}
                  </p>
                  <p className="font-tabular text-xs text-[#1B4332]">
                    Target: {project.next_milestone_date}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Deliverables + Partner Messages */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Deliverables Checklist */}
            <div className="border border-[rgba(17,24,39,0.14)] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[rgba(17,24,39,0.1)] pb-3">
                <h3 className="font-editorial text-2xl text-[#111827]">
                  Itemized Deliverables
                </h3>
                <span className="font-tabular text-xs text-[#4B5563]">
                  {project.deliverables.filter((d) => d.status === "completed").length} /{" "}
                  {project.deliverables.length} Complete
                </span>
              </div>

              <ul className="mt-4 divide-y divide-[rgba(17,24,39,0.1)]">
                {project.deliverables.map((d) => (
                  <li key={d.id} className="flex items-start justify-between gap-4 py-3.5">
                    <div className="flex items-start gap-3">
                      {d.status === "completed" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                      ) : d.status === "in_progress" ? (
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7B4F]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#9CA3AF]" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-[#111827]">
                          {d.title}
                        </p>
                        <p className="mt-0.5 font-tabular text-[11px] text-[#4B5563]">
                          Due {d.due}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 font-tabular text-[10px] uppercase px-2 py-0.5 border ${
                        d.status === "completed"
                          ? "border-[#1B4332]/30 bg-[#1B4332]/10 text-[#1B4332]"
                          : d.status === "in_progress"
                            ? "border-[#9A7B4F]/40 bg-[#9A7B4F]/10 text-[#9A7B4F]"
                            : "border-[rgba(17,24,39,0.15)] bg-[#F8F7F4] text-[#4B5563]"
                      }`}
                    >
                      {d.status.replace("_", " ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Partner Updates & Message Lead Partner */}
            <div className="flex flex-col justify-between border border-[rgba(17,24,39,0.14)] bg-white p-6">
              <div>
                <div className="flex items-center justify-between border-b border-[rgba(17,24,39,0.1)] pb-3">
                  <h3 className="font-editorial text-2xl text-[#111827]">
                    Partner Updates &amp; Notes
                  </h3>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B4332] hover:underline"
                  >
                    Manage in CRM
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>

                <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                  {project.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`border p-3.5 text-xs ${
                        m.role === "Client"
                          ? "border-[rgba(17,24,39,0.15)] bg-[#F8F7F4]"
                          : "border-[#1B4332]/25 bg-[#1B4332]/5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#111827]">
                          {m.sender}{" "}
                          <span className="font-normal text-[#4B5563]">
                            ({m.role})
                          </span>
                        </span>
                        <span className="font-tabular text-[10px] text-[#4B5563]">
                          {m.at}
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-[#111827]">
                        {m.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleSendPartnerNote}
                className="mt-5 space-y-2.5 border-t border-[rgba(17,24,39,0.12)] pt-4"
              >
                <p className="font-tabular text-[10px] tracking-[0.14em] text-[#9A7B4F] uppercase">
                  Message Lead Partner ({project.lead_partner})
                </p>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name & title (optional)"
                  className="w-full border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2 text-xs text-[#111827] outline-none focus:border-[#1B4332]"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Send a note or document confirmation to your partner…"
                    className="flex-1 border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-3 py-2 text-xs text-[#111827] outline-none focus:border-[#1B4332]"
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !messageText.trim()}
                    className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111827] px-4 py-2 text-xs font-medium text-[#F8F7F4] hover:bg-[#1B4332] disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </div>
                {msgSuccess && (
                  <p className="text-[11px] text-[#1B4332]">
                    Note saved directly to Supabase and visible to your Lead Partner.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function PortalPage() {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111827]">
      <SiteHeader currentPath="/portal" />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#4B5563]">
            Loading Client Engagement Portal…
          </div>
        }
      >
        <PortalContent />
      </Suspense>
    </div>
  );
}
