"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";

interface SiteHeaderProps {
  currentPath?: "/" | "/portal" | "/admin";
}

export default function SiteHeader({ currentPath = "/" }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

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

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {currentPath === "/" ? (
            <>
              <a href="#practices" className="text-xs font-medium tracking-[0.06em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Practices
              </a>
              <a href="#work" className="text-xs font-medium tracking-[0.06em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Mandates
              </a>
              <a href="#estimator" className="text-xs font-medium tracking-[0.06em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Estimator
              </a>
              <a href="#consult" className="text-xs font-medium tracking-[0.06em] text-[#4B5563] transition-colors hover:text-[#111827]">
                Consultation
              </a>
            </>
          ) : (
            <Link href="/" className="text-xs font-medium tracking-[0.06em] text-[#4B5563] transition-colors hover:text-[#111827]">
              Advisory Home
            </Link>
          )}

          <span className="h-4 w-px bg-[rgba(17,24,39,0.16)]" aria-hidden="true" />

          <Link
            href="/portal"
            className={`text-xs font-medium tracking-[0.06em] transition-colors ${
              currentPath === "/portal"
                ? "text-[#1B4332] underline underline-offset-4"
                : "text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            Client Portal
          </Link>
          <Link
            href="/admin"
            className={`text-xs font-medium tracking-[0.06em] transition-colors ${
              currentPath === "/admin"
                ? "text-[#1B4332] underline underline-offset-4"
                : "text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            CRM Desk
          </Link>

          <Link
            href={currentPath === "/" ? "#consult" : "/#consult"}
            className="inline-flex items-center gap-1.5 border border-[#111827] bg-[#111827] px-3.5 py-2 text-xs font-medium text-[#F8F7F4] transition-colors hover:bg-[#1B4332] hover:border-[#1B4332]"
          >
            Book Call
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center border border-[rgba(17,24,39,0.15)] text-[#111827] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-b border-[rgba(17,24,39,0.14)] bg-[#F8F7F4] px-4 py-4 md:hidden">
          <div className="flex flex-col divide-y divide-[rgba(17,24,39,0.1)]">
            <Link href="/#practices" onClick={() => setMobileOpen(false)} className="py-3 text-sm font-medium text-[#111827]">
              Practice Areas
            </Link>
            <Link href="/#work" onClick={() => setMobileOpen(false)} className="py-3 text-sm font-medium text-[#111827]">
              Selected Mandates
            </Link>
            <Link href="/#estimator" onClick={() => setMobileOpen(false)} className="py-3 text-sm font-medium text-[#111827]">
              Scope Estimator
            </Link>
            <Link href="/portal" onClick={() => setMobileOpen(false)} className="py-3 text-sm font-medium text-[#1B4332]">
              Client Engagement Portal
            </Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-3 text-sm font-medium text-[#1B4332]">
              Executive CRM Dashboard
            </Link>
            <Link
              href="/#consult"
              onClick={() => setMobileOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 bg-[#111827] py-3 text-sm font-medium text-[#F8F7F4]"
            >
              Book Discovery Call
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
