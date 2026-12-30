"use client";

export function MobileStickyCta() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#060607]/95 px-4 py-3 backdrop-blur-lg md:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <a
        href="#consult"
        className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#E5322A] px-5 text-[14px] font-medium text-white no-underline shadow-[0_0_24px_rgba(229,50,42,0.45)] transition-colors hover:bg-[#FF443A]"
      >
        Schedule Consultation
      </a>
    </div>
  );
}