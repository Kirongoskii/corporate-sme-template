"use client";

export function MobileStickyCta() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCD6C8] bg-[#F6F3EC]/95 px-4 py-3 backdrop-blur-sm md:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <a
        href="#consult"
        className="flex min-h-[46px] w-full items-center justify-center rounded-none bg-[#1E3A34] px-5 text-[15px] font-medium text-[#F6F3EC] no-underline"
      >
        Schedule a consultation
      </a>
    </div>
  );
}
