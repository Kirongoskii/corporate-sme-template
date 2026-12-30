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
    { label: "Home", href: "/", active: currentPath === "/" },
    { label: "Practice", href: "/#practice", active: false },
    { label: "Corridors", href: "/#corridors", active: false },
    { label: "Briefs", href: "/#cases", active: false },
    { label: "Portal", href: "/portal", active: currentPath === "/portal" },
    { label: "Admin", href: "/admin", active: currentPath === "/admin" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#060607]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-white no-underline">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FF4D3F] to-[#B91C1C] text-[12px] font-bold text-white shadow-[0_0_18px_rgba(229,50,42,0.5)]"
          >
            M
          </span>
          <span className="font-sans text-[15px] font-semibold tracking-[-0.02em] text-white">
            Meridian
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] p-1 md:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={"rounded-full px-4 py-1.5 text-[12.5px] font-medium transition-colors no-underline " + (item.active ? "bg-[#E5322A] text-white shadow-[0_0_18px_rgba(229,50,42,0.4)]" : "text-white/65 hover:text-white")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#consult"
            className="inline-flex min-h-[38px] items-center rounded-full bg-[#E5322A] px-4 text-[12.5px] font-medium text-white no-underline shadow-[0_0_24px_rgba(229,50,42,0.42)] transition-colors hover:bg-[#FF443A]"
          >
            Book a Call
          </Link>
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0A0A0C] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={"rounded-xl px-3.5 py-2.5 text-[14px] font-medium no-underline " + (item.active ? "bg-[#E5322A] text-white" : "text-white/75 hover:bg-white/[0.06] hover:text-white")}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}