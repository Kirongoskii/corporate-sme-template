"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight, MessageSquare } from "lucide-react";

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

  const navLinkClass =
    "whitespace-nowrap px-2.5 lg:px-3.5 text-[10.5px] lg:text-[11px] font-semibold tracking-[0.12em] text-[#0D0D0D] uppercase transition-colors hover:text-[#1D3E8A]";

  return (
    <header className="sticky top-0 z-50 h-[68px] border-b border-[rgba(13,13,13,0.14)] bg-[#F9F8F5] text-[#0D0D0D]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Swiss Editorial Masthead Lockup */}
        <Link href="/" className="group flex shrink-0 flex-col justify-center leading-none">
          <span className="font-editorial text-[21px] leading-[0.95] tracking-[0.15em] text-[#0D0D0D] uppercase sm:text-[23px]">
            Meridian
          </span>
          <span className="mt-0.5 text-[9.5px] font-semibold tracking-[0.22em] text-[#0D0D0D] uppercase">
            East Africa
          </span>
          <span className="mt-0.5 hidden font-tabular text-[7.5px] tracking-[0.12em] text-[#4A4E57] uppercase sm:block">
            Nairobi · Corporate Advisory &amp; Strategy
          </span>
        </Link>

        {/* Pipe-Separated Swiss Navigation */}
        <nav
          className="hidden items-center md:flex"
          aria-label="Primary navigation"
        >
          {currentPath === "/" ? (
            <>
              <a href="#practices" className={navLinkClass}>
                Practices
              </a>
              <span className="h-3.5 w-px bg-[rgba(13,13,13,0.22)]" aria-hidden="true" />
              <a href="#work" className={navLinkClass}>
                Mandates
              </a>
              <span className="h-3.5 w-px bg-[rgba(13,13,13,0.22)]" aria-hidden="true" />
              <a href="#estimator" className={navLinkClass}>
                Estimator
              </a>
              <span className="h-3.5 w-px bg-[rgba(13,13,13,0.22)]" aria-hidden="true" />
              <Link href="/portal" className={navLinkClass}>
                Client Portal
              </Link>
              <span className="h-3.5 w-px bg-[rgba(13,13,13,0.22)]" aria-hidden="true" />
              <button
                type="button"
                onClick={handleAdvisorClick}
                className={navLinkClass + " inline-flex cursor-pointer items-center gap-1.5"}
              >
                <span>Advisory Desk</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/" className={navLinkClass}>
                Overview
              </Link>
              <span className="h-3.5 w-px bg-[rgba(13,13,13,0.22)]" aria-hidden="true" />
              <Link
                href="/portal"
                className={
                  navLinkClass +
                  (currentPath === "/portal" ? " !text-[#1D3E8A] underline underline-offset-4" : "")
                }
              >
                Client Portal
              </Link>
              <span className="h-3.5 w-px bg-[rgba(13,13,13,0.22)]" aria-hidden="true" />
              <Link
                href="/admin"
                className={
                  navLinkClass +
                  (currentPath === "/admin" ? " !text-[#1D3E8A] underline underline-offset-4" : "")
                }
              >
                Admin CRM
              </Link>
            </>
          )}
        </nav>

        {/* Primary Cobalt-Navy Action CTA */}
        <div className="hidden shrink-0 items-center md:flex">
          <Link
            href={currentPath === "/" ? "#consult" : "/#consult"}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-[#1D3E8A] px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.14em] text-[#F9F8F5] uppercase transition-colors hover:bg-[#142D69] lg:px-5 lg:text-[11px]"
          >
            <span>Book Discovery</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[rgba(13,13,13,0.18)] text-[#0D0D0D] transition-colors hover:border-[#1D3E8A] hover:text-[#1D3E8A] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[rgba(13,13,13,0.16)] bg-[#F9F8F5] px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col divide-y divide-[rgba(13,13,13,0.1)]">
            <Link
              href={currentPath === "/" ? "#practices" : "/#practices"}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-xs font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
            >
              Practices
            </Link>
            <Link
              href={currentPath === "/" ? "#work" : "/#work"}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-xs font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
            >
              Mandates
            </Link>
            <Link
              href={currentPath === "/" ? "#estimator" : "/#estimator"}
              onClick={() => setMobileOpen(false)}
              className="py-3 text-xs font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
            >
              Scope Estimator
            </Link>
            <Link
              href="/portal"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-xs font-semibold tracking-[0.14em] text-[#0D0D0D] uppercase"
            >
              Client Portal
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-xs font-semibold tracking-[0.14em] text-[#4A4E57] uppercase"
            >
              Executive CRM
            </Link>
            {currentPath === "/" && (
              <button
                type="button"
                onClick={handleAdvisorClick}
                className="flex cursor-pointer items-center gap-2 py-3 text-left text-xs font-semibold tracking-[0.14em] text-[#1D3E8A] uppercase"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Advisory Desk</span>
              </button>
            )}
          </div>
          <div className="mt-4 pt-2">
            <Link
              href={currentPath === "/" ? "#consult" : "/#consult"}
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 bg-[#1D3E8A] px-4 py-3 text-xs font-semibold tracking-[0.14em] text-[#F9F8F5] uppercase"
            >
              <span>Book Discovery</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
