"use client";

import React, { useState, useEffect } from "react";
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
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    if (currentPath !== "/") {
      setScrolledPastHero(true);
      return;
    }
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [currentPath]);

  const isDark = currentPath === "/" && !scrolledPastHero;

  const handleAdvisorClick = () => {
    setMobileOpen(false);
    if (onOpenAdvisor) {
      onOpenAdvisor();
    } else if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("meridian:open-advisor"));
    }
  };

  return (
    <header
      className={
        "sticky top-0 z-50 h-16 border-b backdrop-blur-md transition-colors duration-300 " +
        (isDark
          ? "border-white/10 bg-[#0B1411]/88 text-[#F5F2EB]"
          : "border-[rgba(14,22,19,0.12)] bg-[#F7F5F0]/95 text-[#0E1613]")
      }
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span
            className={
              "flex h-8 w-8 items-center justify-center border font-editorial text-lg transition-colors " +
              (isDark
                ? "border-[#C9A465]/65 bg-[#1B4332]/85 text-[#F5F2EB]"
                : "border-[#0E1613] bg-[#0B1411] text-[#C9A465]")
            }
          >
            M
          </span>
          <div className="leading-tight">
            <span
              className={
                "block text-xs font-semibold tracking-[0.22em] uppercase transition-colors " +
                (isDark ? "text-[#F5F2EB]" : "text-[#0E1613]")
              }
            >
              Meridian
            </span>
            <span
              className={
                "block text-[10px] tracking-[0.18em] uppercase transition-colors " +
                (isDark ? "text-[#C9A465]" : "text-[#4A5550]")
              }
            >
              East Africa
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-4 lg:gap-6 md:flex" aria-label="Primary navigation">
          {currentPath === "/" ? (
            <>
              <a
                href="#practices"
                className={
                  "text-xs font-medium tracking-[0.05em] transition-colors " +
                  (isDark
                    ? "text-[#F5F2EB]/72 hover:text-[#C9A465]"
                    : "text-[#4A5550] hover:text-[#0E1613]")
                }
              >
                Practices
              </a>
              <a
                href="#work"
                className={
                  "text-xs font-medium tracking-[0.05em] transition-colors " +
                  (isDark
                    ? "text-[#F5F2EB]/72 hover:text-[#C9A465]"
                    : "text-[#4A5550] hover:text-[#0E1613]")
                }
              >
                Mandates
              </a>
              <a
                href="#estimator"
                className={
                  "text-xs font-medium tracking-[0.05em] transition-colors " +
                  (isDark
                    ? "text-[#F5F2EB]/72 hover:text-[#C9A465]"
                    : "text-[#4A5550] hover:text-[#0E1613]")
                }
              >
                Estimator
              </a>
              <a
                href="#consult"
                className={
                  "text-xs font-medium tracking-[0.05em] transition-colors " +
                  (isDark
                    ? "text-[#F5F2EB]/72 hover:text-[#C9A465]"
                    : "text-[#4A5550] hover:text-[#0E1613]")
                }
              >
                Consultation
              </a>
            </>
          ) : (
            <Link
              href="/"
              className="text-xs font-medium tracking-[0.05em] text-[#4A5550] transition-colors hover:text-[#0E1613]"
            >
              Advisory Home
            </Link>
          )}

          <span
            className={
              "h-4 w-px transition-colors " +
              (isDark ? "bg-white/15" : "bg-[rgba(14,22,19,0.16)]")
            }
            aria-hidden="true"
          />

          <Link
            href="/portal"
            className={
              "whitespace-nowrap text-xs font-medium tracking-[0.05em] transition-colors " +
              (currentPath === "/portal"
                ? "text-[#1B4332] underline underline-offset-4"
                : isDark
                  ? "text-[#F5F2EB]/72 hover:text-[#C9A465]"
                  : "text-[#4A5550] hover:text-[#0E1613]")
            }
          >
            Client Portal
          </Link>
          <Link
            href="/admin"
            className={
              "whitespace-nowrap text-xs font-medium tracking-[0.05em] transition-colors " +
              (currentPath === "/admin"
                ? "text-[#1B4332] underline underline-offset-4"
                : isDark
                  ? "text-[#F5F2EB]/72 hover:text-[#C9A465]"
                  : "text-[#4A5550] hover:text-[#0E1613]")
            }
          >
            CRM Desk
          </Link>

          {currentPath === "/" && (
            <button
              type="button"
              onClick={handleAdvisorClick}
              className={
                "inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap border px-3 py-2 text-xs font-medium transition-colors " +
                (isDark
                  ? "border-[#C9A465]/45 bg-white/[0.04] text-[#F5F2EB] hover:border-[#C9A465] hover:bg-[#C9A465]/15"
                  : "border-[#9A7B4F]/55 bg-white text-[#0E1613] hover:border-[#1B4332] hover:bg-[#EFECE5]")
              }
              aria-label="Open Meridian AI Advisory Desk"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#C9A465]" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C9A465]" />
              </span>
              Advisory Desk
            </button>
          )}

          <Link
            href={currentPath === "/" ? "#consult" : "/#consult"}
            className={
              "inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-semibold tracking-[0.03em] transition-colors " +
              (isDark
                ? "bg-[#F5F2EB] text-[#0B1411] hover:bg-[#C9A465]"
                : "bg-[#0B1411] text-[#F5F2EB] hover:bg-[#1B4332]")
            }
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
              className={
                "inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-[11px] font-medium transition-colors " +
                (isDark
                  ? "border-[#C9A465]/50 bg-white/[0.05] text-[#F5F2EB]"
                  : "border-[#9A7B4F]/55 bg-white text-[#0E1613]")
              }
              aria-label="Open Meridian AI Advisory Desk"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#C9A465]" />
              Advisor
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={
              "inline-flex h-9 w-9 cursor-pointer items-center justify-center border transition-colors " +
              (isDark
                ? "border-white/20 text-[#F5F2EB]"
                : "border-[rgba(14,22,19,0.16)] text-[#0E1613]")
            }
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={
            "border-b px-4 py-4 md:hidden " +
            (isDark
              ? "border-white/10 bg-[#0B1411] text-[#F5F2EB]"
              : "border-[rgba(14,22,19,0.12)] bg-[#F7F5F0] text-[#0E1613]")
          }
        >
          <div className="flex flex-col gap-3 text-sm">
            {currentPath === "/" ? (
              <>
                <a href="#practices" onClick={() => setMobileOpen(false)} className="py-1 opacity-85 hover:opacity-100">
                  Practice Areas
                </a>
                <a href="#work" onClick={() => setMobileOpen(false)} className="py-1 opacity-85 hover:opacity-100">
                  Selected Mandates
                </a>
                <a href="#estimator" onClick={() => setMobileOpen(false)} className="py-1 opacity-85 hover:opacity-100">
                  Engagement Scope Estimator
                </a>
                <a href="#consult" onClick={() => setMobileOpen(false)} className="py-1 opacity-85 hover:opacity-100">
                  Schedule Consultation
                </a>
              </>
            ) : (
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-1 opacity-85">
                Advisory Home
              </Link>
            )}
            <div className={"my-1 border-t " + (isDark ? "border-white/10" : "border-[rgba(14,22,19,0.12)]")} />
            <Link
              href="/portal"
              onClick={() => setMobileOpen(false)}
              className={"py-1 font-medium " + (isDark ? "text-[#C9A465]" : "text-[#1B4332]")}
            >
              Client Engagement Portal
            </Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-1 font-medium">
              Executive CRM Desk
            </Link>
            <Link
              href={currentPath === "/" ? "#consult" : "/#consult"}
              onClick={() => setMobileOpen(false)}
              className={
                "mt-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold " +
                (isDark
                  ? "bg-[#C9A465] text-[#0B1411]"
                  : "bg-[#0B1411] text-[#F5F2EB]")
              }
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
