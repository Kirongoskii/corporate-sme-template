"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Download,
  Search,
  ArrowRight,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  Briefcase,
  Users,
  TrendingUp,
  Calendar,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import {
  LEAD_STAGES,
  formatKsh,
  type CorporateLead,
  type CorporateProject,
  type LeadStage,
} from "@/lib/meridian-data";

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<"leads" | "projects">("leads");
  const [leads, setLeads] = useState<CorporateLead[]>([]);
  const [projects, setProjects] = useState<CorporateProject[]>([]);
  const [stageFilter, setStageFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [partnerNotes, setPartnerNotes] = useState<Record<string, string>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, projRes] = await Promise.all([
        fetch("/api/leads", { cache: "no-store" }),
        fetch("/api/projects", { cache: "no-store" }),
      ]);
      const leadsData = await leadsRes.json();
      const projData = await projRes.json();
      setLeads(leadsData.leads || []);
      setProjects(projData.projects || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const advanceStage = async (lead: CorporateLead) => {
    const idx = LEAD_STAGES.indexOf(lead.stage);
    const nextStage: LeadStage =
      idx >= 0 && idx < LEAD_STAGES.length - 1 ? LEAD_STAGES[idx + 1] : "New";
    setUpdatingId(lead.id);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: nextStage }),
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        setLeads((prev) =>
          prev.map((l) => (l.id === lead.id ? data.lead : l))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const updateProject = async (
    code: string,
    payload: Record<string, unknown>
  ) => {
    setUpdatingId(code);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.project) {
        setProjects((prev) =>
          prev.map((p) => (p.code === code ? data.project : p))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const exportCsv = () => {
    const headers = [
      "Ref Code",
      "Company",
      "Contact",
      "Email",
      "Phone",
      "Practice Area",
      "Size",
      "Budget Tier",
      "Preferred Date",
      "Slot",
      "Est KSh",
      "Stage",
    ];
    const rows = filteredLeads.map((l) => [
      l.ref_code,
      l.company_name,
      l.contact_name,
      l.email,
      l.phone,
      l.practice_area,
      l.company_size,
      l.budget_tier,
      l.preferred_date,
      l.preferred_slot,
      String(l.estimated_ksh),
      l.stage,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meridian-east-africa-pipeline.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredLeads = leads.filter((l) => {
    if (stageFilter !== "All" && l.stage !== stageFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      l.company_name.toLowerCase().includes(q) ||
      l.contact_name.toLowerCase().includes(q) ||
      l.ref_code.toLowerCase().includes(q) ||
      l.practice_area.toLowerCase().includes(q)
    );
  });

  const totalPipelineKsh = leads
    .filter((l) => l.stage !== "Closed")
    .reduce((sum, l) => sum + (l.estimated_ksh || 0), 0);

  const discoveryCount = leads.filter(
    (l) => l.stage === "Discovery" || l.stage === "New"
  ).length;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111827]">
      <SiteHeader currentPath="/admin" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[rgba(17,24,39,0.12)] pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-tabular text-[11px] tracking-[0.16em] text-[#9A7B4F] uppercase">
                Executive CRM &amp; Pipeline Operations
              </span>
              <span className="shrink-0 whitespace-nowrap border border-[#1B4332]/30 bg-[#1B4332]/10 px-2 py-0.5 font-tabular text-[10px] text-[#1B4332]">
                Live Demo · Supabase
              </span>
            </div>
            <h1 className="mt-1.5 font-editorial text-3xl text-[#111827] sm:text-4xl">
              Meridian Partner Desk
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[rgba(17,24,39,0.2)] bg-white px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#EFECE6]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111827] px-3.5 py-2 text-xs font-medium text-[#F8F7F4] hover:bg-[#1B4332]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* 4 Live KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="min-w-0 border border-[rgba(17,24,39,0.14)] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#4B5563]">
              <span className="text-[11px] tracking-[0.1em] uppercase">Total Leads</span>
              <Users className="h-4 w-4 text-[#9A7B4F]" />
            </div>
            <p className="mt-2 font-tabular text-2xl font-semibold text-[#111827]">
              {leads.length}
            </p>
          </div>

          <div className="min-w-0 border border-[rgba(17,24,39,0.14)] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#4B5563]">
              <span className="text-[11px] tracking-[0.1em] uppercase">Discovery Queue</span>
              <Calendar className="h-4 w-4 text-[#9A7B4F]" />
            </div>
            <p className="mt-2 font-tabular text-2xl font-semibold text-[#111827]">
              {discoveryCount}
            </p>
          </div>

          <div className="min-w-0 border border-[rgba(17,24,39,0.14)] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#4B5563]">
              <span className="text-[11px] tracking-[0.1em] uppercase">Pipeline Value</span>
              <TrendingUp className="h-4 w-4 text-[#1B4332]" />
            </div>
            <p className="mt-2 whitespace-nowrap font-tabular text-[15px] font-semibold text-[#1B4332] sm:text-xl lg:text-2xl">
              {formatKsh(totalPipelineKsh)}
            </p>
          </div>

          <div className="min-w-0 border border-[rgba(17,24,39,0.14)] bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between text-[#4B5563]">
              <span className="text-[11px] tracking-[0.1em] uppercase">Active Engagements</span>
              <Briefcase className="h-4 w-4 text-[#9A7B4F]" />
            </div>
            <p className="mt-2 font-tabular text-2xl font-semibold text-[#111827]">
              {projects.length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex border-b border-[rgba(17,24,39,0.14)]">
          <button
            type="button"
            onClick={() => setTab("leads")}
            className={`cursor-pointer border-b-2 px-5 py-3 text-xs font-semibold tracking-[0.08em] uppercase transition-colors ${
              tab === "leads"
                ? "border-[#1B4332] text-[#111827]"
                : "border-transparent text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            Leads &amp; Consultations ({leads.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("projects")}
            className={`cursor-pointer border-b-2 px-5 py-3 text-xs font-semibold tracking-[0.08em] uppercase transition-colors ${
              tab === "projects"
                ? "border-[#1B4332] text-[#111827]"
                : "border-transparent text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            Client Engagements ({projects.length})
          </button>
        </div>

        {loading ? (
          <div className="mt-6 border border-[rgba(17,24,39,0.12)] bg-white p-8 text-sm text-[#4B5563]">
            Syncing with Supabase…
          </div>
        ) : tab === "leads" ? (
          <div className="mt-6 space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div className="flex flex-wrap gap-1.5">
                {["All", ...LEAD_STAGES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors ${
                      stageFilter === st
                        ? "border-[#111827] bg-[#111827] text-[#F8F7F4]"
                        : "border-[rgba(17,24,39,0.16)] bg-white text-[#111827] hover:border-[#111827]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search company, contact, or ref…"
                  className="w-full border border-[rgba(17,24,39,0.18)] bg-white py-2 pr-3 pl-9 text-xs text-[#111827] outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            {/* Leads Table */}
            <div className="overflow-x-auto border border-[rgba(17,24,39,0.14)] bg-white">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[rgba(17,24,39,0.12)] bg-[#EFECE6]/70 font-tabular text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Organization &amp; Contact</th>
                    <th className="px-4 py-3">Practice Area</th>
                    <th className="px-4 py-3">Slot (EAT)</th>
                    <th className="px-4 py-3">Est. Value</th>
                    <th className="px-4 py-3">Stage</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(17,24,39,0.1)]">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#F8F7F4]">
                      <td className="whitespace-nowrap px-4 py-3.5 font-tabular font-medium text-[#1B4332]">
                        {lead.ref_code}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#111827]">
                          {lead.company_name}
                        </p>
                        <p className="text-[11px] text-[#4B5563]">
                          {lead.contact_name} · {lead.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[#111827]">
                        {lead.practice_area}
                      </td>
                      <td className="px-4 py-3.5 font-tabular whitespace-nowrap text-[#4B5563]">
                        {lead.preferred_date}
                        <span className="block text-[10px]">
                          {lead.preferred_slot}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-tabular whitespace-nowrap font-medium text-[#111827]">
                        {formatKsh(lead.estimated_ksh)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-block whitespace-nowrap border border-[#9A7B4F]/40 bg-[#F8F7F4] px-2 py-0.5 font-tabular text-[10px] font-medium text-[#111827]">
                          {lead.stage}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          disabled={updatingId === lead.id}
                          onClick={() => advanceStage(lead)}
                          className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap border border-[#111827] bg-white px-2.5 py-1 text-[11px] font-medium text-[#111827] hover:bg-[#111827] hover:text-[#F8F7F4] disabled:opacity-40"
                        >
                          Advance
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredLeads.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-[#4B5563]"
                      >
                        No leads match this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {projects.map((p) => (
              <div
                key={p.code}
                className="flex flex-col justify-between border border-[rgba(17,24,39,0.14)] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-tabular text-xs font-semibold text-[#1B4332]">
                      {p.code}
                    </span>
                    <Link
                      href={`/portal?code=${p.code}`}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9A7B4F] hover:text-[#111827]"
                    >
                      Open Portal
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <h3 className="mt-2 font-editorial text-xl text-[#111827]">
                    {p.client_name}
                  </h3>
                  <p className="text-xs text-[#4B5563]">{p.engagement_title}</p>

                  {/* Progress Adjustment */}
                  <div className="mt-4 border-y border-[rgba(17,24,39,0.1)] py-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#4B5563]">Phase: {p.status}</span>
                      <span className="font-tabular font-semibold text-[#1B4332]">
                        {p.progress_pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-[#EFECE6]">
                      <div
                        className="h-full bg-[#1B4332]"
                        style={{ width: `${p.progress_pct}%` }}
                      />
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        disabled={updatingId === p.code || p.progress_pct <= 0}
                        onClick={() =>
                          updateProject(p.code, {
                            progress_pct: Math.max(0, p.progress_pct - 10),
                          })
                        }
                        className="flex-1 cursor-pointer border border-[rgba(17,24,39,0.18)] py-1 font-tabular text-[11px] hover:bg-[#EFECE6] disabled:opacity-40"
                      >
                        -10%
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === p.code || p.progress_pct >= 100}
                        onClick={() =>
                          updateProject(p.code, {
                            progress_pct: Math.min(100, p.progress_pct + 10),
                          })
                        }
                        className="flex-1 cursor-pointer border border-[#1B4332] bg-[#1B4332] py-1 font-tabular text-[11px] text-white hover:bg-[#111827] disabled:opacity-40"
                      >
                        +10% Progress
                      </button>
                    </div>
                  </div>

                  {/* Quick Deliverable Status Toggle */}
                  <div className="mt-3 space-y-1.5">
                    {p.deliverables.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        disabled={updatingId === p.code}
                        onClick={() => {
                          const nextStatus =
                            d.status === "pending"
                              ? "in_progress"
                              : d.status === "in_progress"
                                ? "completed"
                                : "pending";
                          const nextDeliverables = p.deliverables.map((item) =>
                            item.id === d.id
                              ? { ...item, status: nextStatus }
                              : item
                          );
                          updateProject(p.code, {
                            deliverables: nextDeliverables,
                          });
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-2 border border-[rgba(17,24,39,0.1)] px-2.5 py-1.5 text-left text-[11px] hover:bg-[#F8F7F4]"
                      >
                        <span className="truncate text-[#111827]">{d.title}</span>
                        <span className="shrink-0 font-tabular text-[10px] text-[#1B4332]">
                          {d.status === "completed" ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            d.status
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Post Partner Update */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const note = (partnerNotes[p.code] || "").trim();
                    if (!note) return;
                    updateProject(p.code, {
                      newMessage: {
                        sender: p.lead_partner,
                        role: "Lead Partner",
                        text: note,
                      },
                    }).then(() =>
                      setPartnerNotes((prev) => ({ ...prev, [p.code]: "" }))
                    );
                  }}
                  className="mt-4 flex gap-1.5 border-t border-[rgba(17,24,39,0.1)] pt-3"
                >
                  <input
                    type="text"
                    value={partnerNotes[p.code] || ""}
                    onChange={(e) =>
                      setPartnerNotes((prev) => ({
                        ...prev,
                        [p.code]: e.target.value,
                      }))
                    }
                    placeholder="Post partner update to /portal…"
                    className="flex-1 border border-[rgba(17,24,39,0.18)] bg-[#F8F7F4] px-2.5 py-1.5 text-xs outline-none focus:border-[#1B4332]"
                  />
                  <button
                    type="submit"
                    disabled={updatingId === p.code}
                    className="cursor-pointer bg-[#111827] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#1B4332]"
                  >
                    Post
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
