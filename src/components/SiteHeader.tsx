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
    "whitespace-nowrap px-3 text-[14px] font-medium text-[#0D0D0D] transition-colors hover:text-[#1D3E8A]";
  const mobileLinkClass = "py-3 text-[15px] font-medium text-[#0D0D0D]";
  const anchor = (id: string) => (currentPath === "/" ? id : "/" + id);

  return (
    <header className="sticky top-0 z-50 h-[68px] border-b border-[rgba(13,13,13,0.14)] bg-[#F9F8F5] text-[#0D0D0D]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 flex-col justify-center leading-none">
          <span className="font-editorial text-[22px] leading-[0.95] tracking-[0.15em] text-[#0D0D0D] uppercase sm:text-[24px]">
            Meridian
          </span>
          <span className="mt-1 text-[12px] font-medium text-[#4A4E57]">
            East Africa
          </span>
        </Link>

        <nav className="hidden items-center lg:flex" aria-label="Primary navigation">
          {currentPath === "/" ? (
            <>
              <a href="#practices" className={navLinkClass}>Services</a>
              <a href="#work" className={navLinkClass}>Our work</a>
              <a href="#estimator" className={navLinkClass}>Fees</a>
              <Link href="/portal" className={navLinkClass}>Client portal</Link>
            </>
          ) : (
            <>
              <Link href="/" className={navLinkClass}>Home</Link>
              <Link
                href="/portal"
                className={navLinkClass + (currentPath === "/portal" ? " !text-[#1D3E8A] underline underline-offset-4" : "")}
              >
                Client portal
              </Link>
              <Link
                href="/admin"
                className={navLinkClass + (currentPath === "/admin" ? " !text-[#1D3E8A] underline underline-offset-4" : "")}
              >
                Staff desk
              </Link>
            </>
          )}
        </nav>

        <div className="hidden shrink-0 items-center lg:flex">
          <Link
            href={anchor("#consult")}
            className="inline-flex items-center gap-2 whitespace-nowrap bg-[#1D3E8A] px-5 py-2.5 text-[14px] font-medium text-[#F9F8F5] transition-colors hover:bg-[#142D69]"
          >
            <span>Book a consultation</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[rgba(13,13,13,0.18)] text-[#0D0D0D] transition-colors hover:border-[#1D3E8A] hover:text-[#1D3E8A] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-[rgba(13,13,13,0.16)] bg-[#F9F8F5] px-4 py-4 shadow-lg lg:hidden">
          <div className="flex flex-col divide-y divide-[rgba(13,13,13,0.1)]">
            <Link href={anchor("#practices")} onClick={() => setMobileOpen(false)} className={mobileLinkClass}>Services</Link>
            <Link href={anchor("#work")} onClick={() => setMobileOpen(false)} className={mobileLinkClass}>Our work</Link>
            <Link href={anchor("#estimator")} onClick={() => setMobileOpen(false)} className={mobileLinkClass}>Fees</Link>
            <Link href="/portal" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>Client portal</Link>
            {currentPath === "/admin" || currentPath === "/portal" ? (
              <Link href="/admin" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>Staff desk</Link>
            ) : null}
            {currentPath === "/" && (
              <button
                type="button"
                onClick={handleAdvisorClick}
                className="flex cursor-pointer items-center gap-2 py-3 text-left text-[15px] font-medium text-[#1D3E8A]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Ask a question</span>
              </button>
            )}
          </div>
          <div className="mt-4 pt-2">
            <Link
              href={anchor("#consult")}
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 bg-[#1D3E8A] px-4 py-3 text-[15px] font-medium text-[#F9F8F5]"
            >
              <span>Book a consultation</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
