"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight, MessageSquare } from "lucide-react";

interface SiteHeaderProps {
  currentPath?: "/" | "/portal" | "/admin";
  onOpenAdvisor?: () => void;
}

export default function SiteHeader({
  currentPath = "/",
  onOpenAdvisor,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAdvisorClick = () => {
    setMobileOpen(false);
    if (onOpenAdvisor) {
      onOpenAdvisor();
    } else if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("meridian:open-advisor"));
    }
  };

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-[rgba(17,24,39,0.12)] bg-[#F8F7F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center border border-[#111827] bg-[#1B4332] font-editorial text-lg text-[#F8F7F4]">
            M
          </span>
          <div className="leading-tight">
            <span className="block text-xs font-semibold tracking-[0.2em] text-[#111827] uppercase">
              Meridian
            </span>
            <span className="block text-[10px] tracking-[0.16em] text-[#4B5563] uppercase">
              East Africa
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-4 lg:gap-6 md:flex" aria-label="Primary navigation">
          {currentPath === "/" ? (
            <>
              <a href="#practices" className="text-xs font-medium tracking-[0.04em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Practices
              </a>
              <a href="#work" className="text-xs font-medium tracking-[0.04em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Mandates
              </a>
              <a href="#estimator" className="text-xs font-medium tracking-[0.04em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Estimator
              </a>
              <a href="#consult" className="text-xs font-medium tracking-[0.04em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Consultation
              </a>
            </>
          ) : (
            <Link href="/" className="text-xs font-medium tracking-[0.04em] text-[#4B5563] transition-colors hover:text-[#111827]">
              Advisory Home
            </Link>
          )}

          <span className="h-4 w-px bg-[rgba(17,24,39,0.16)]" aria-hidden="true" />

          <Link
            href="/portal"
            className={
              "whitespace-nowrap text-xs font-medium tracking-[0.04em] transition-colors " +
              (currentPath === "/portal"
                ? "text-[#1B4332] underline underline-offset-4"
                : "text-[#4B5563] hover:text-[#111827]")
            }
          >
            Client Portal
          </Link>
          <Link
            href="/admin"
            className={
              "whitespace-nowrap text-xs font-medium tracking-[0.04em] transition-colors " +
              (currentPath === "/admin"
                ? "text-[#1B4332] underline underline-offset-4"
                : "text-[#4B5563] hover:text-[#111827]")
            }
          >
            CRM Desk
          </Link>

          {currentPath === "/" && (
            <button
              type="button"
              onClick={handleAdvisorClick}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[#9A7B4F]/55 bg-white px-3 py-2 text-xs font-medium text-[#111827] transition-colors hover:border-[#1B4332] hover:bg-[#EFECE6]"
              aria-label="Open Meridian AI Advisory Desk"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#1B4332]" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#1B4332]" />
              </span>
              <span>Advisory Desk</span>
            </button>
          )}

          <Link
            href={currentPath === "/" ? "#consult" : "/#consult"}
            className="inline-flex items-center gap-1.5 whitespace-nowrap border border-[#111827] bg-[#111827] px-3.5 py-2 text-xs font-medium text-[#F8F7F4] transition-colors hover:border-[#1B4332] hover:bg-[#1B4332]"
          >
            Book Call
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          {currentPath === "/" && (
            <button
              type="button"
              onClick={handleAdvisorClick}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-[#9A7B4F]/55 bg-white px-2.5 text-[11px] font-medium text-[#111827]"
              aria-label="Open Meridian AI Advisory Desk"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#1B4332]" />
              <span>Advisor</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center border border-[rgba(17,24,39,0.15)] text-[#111827]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[rgba(17,24,39,0.15)] bg-[#F8F7F4] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm">
            {currentPath === "/" ? (
              <>
                <a href="#practices" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#111827]">
                  Practices
                </a>
                <a href="#work" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#111827]">
                  Selected Mandates
                </a>
                <a href="#estimator" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#111827]">
                  Scope &amp; ROI Estimator
                </a>
                <a href="#consult" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#111827]">
                  Consultation Scheduler
                </a>
              </>
            ) : (
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#111827]">
                Advisory Home
              </Link>
            )}
            <div className="my-1 border-t border-[rgba(17,24,39,0.12)]" />
            <Link href="/portal" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#1B4332]">
              Client Engagement Portal
            </Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-1 font-medium text-[#111827]">
              Executive CRM Desk
            </Link>
            <Link
              href={currentPath === "/" ? "#consult" : "/#consult"}
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex items-center justify-center gap-1.5 bg-[#111827] px-4 py-2.5 text-xs font-medium text-[#F8F7F4]"
            >
              Book a Discovery Call
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}