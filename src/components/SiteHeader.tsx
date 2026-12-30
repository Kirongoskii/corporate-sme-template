"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

interface SiteHeaderProps {
  currentPath?: "/" | "/portal" | "/admin";
}

export default function SiteHeader({ currentPath = "/" }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Practice", href: "/#practice", active: false },
    { label: "Regional desks", href: "/#corridors", active: false },
    { label: "Briefs", href: "/#cases", active: false },
    { label: "Client portal", href: "/portal", active: currentPath === "/portal" },
    { label: "Admin", href: "/admin", active: currentPath === "/admin" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCD6C8] bg-[#F6F3EC]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex items-baseline gap-2.5 text-[#17201C] no-underline">
          <span className="font-serif text-[26px] leading-none tracking-[-0.01em]">Meridian</span>
          <span className="hidden text-[13px] text-[#5B635E] sm:inline">East Africa</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={"text-[14.5px] no-underline transition-colors " + (item.active ? "text-[#17201C] underline decoration-[#1E3A34] underline-offset-[6px]" : "text-[#3E4642] hover:text-[#17201C]")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#consult"
            className="hidden min-h-[42px] items-center rounded-none bg-[#1E3A34] px-5 text-[14px] font-medium text-[#F6F3EC] no-underline transition-colors hover:bg-[#2C5148] sm:inline-flex"
          >
            Schedule a consultation
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-[#CFC8B8] text-[#17201C] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#DCD6C8] bg-[#F6F3EC] px-5 py-3 md:hidden">
          <div className="flex flex-col">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={"border-b border-[#E4DECF] py-3.5 font-serif text-[22px] no-underline " + (item.active ? "text-[#1E3A34]" : "text-[#17201C]")}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#consult"
              onClick={() => setMobileOpen(false)}
              className="mt-4 inline-flex min-h-[46px] items-center justify-center bg-[#1E3A34] px-5 text-[15px] font-medium text-[#F6F3EC] no-underline"
            >
              Schedule a consultation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
