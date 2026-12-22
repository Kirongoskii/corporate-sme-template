"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MessageSquare, X, Send, ArrowUpRight, Compass } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  suggestedPractice?: string;
  suggestedAction?: "consult" | "estimator" | "portal";
}

interface AiAdvisorProps {
  onPrefillConsult: (practiceArea?: string) => void;
  onOpenEstimator: () => void;
}

const STARTER_PROMPTS = [
  "KRA eTIMS & VAT recovery fees?",
  "How does EAC regional expansion work?",
  "AI & n8n workflow ROI for Kenyan SMEs?",
  "What is your proposal SLA?",
];

export default function AiAdvisor({
  onPrefillConsult,
  onOpenEstimator,
}: AiAdvisorProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Good day. I am Meridian East Africa's intake advisor. Ask about our KRA/EAC compliance mandates, KSh fee ranges, AI workflow retainers, or partner availability in Westlands.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            data.reply ||
            "Please reach our Westlands desk directly on +254 113 196 070 or book a discovery call below.",
          suggestedPractice: data.suggestedPractice,
          suggestedAction: data.suggestedAction,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Our intake desk is momentarily busy. You can schedule directly in the Consultation Scheduler below or message us on WhatsApp (+254 113 196 070).",
          suggestedAction: "consult",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Restrained Editorial Floating Trigger */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-4 bottom-3.5 z-40 inline-flex cursor-pointer items-center gap-2 border border-[#9A7B4F]/60 bg-[#111827] px-3 py-2 text-[11px] font-medium tracking-[0.06em] text-[#F8F7F4] shadow-lg transition-colors hover:bg-[#1B4332]"
          aria-label="Open Meridian AI Advisory Assistant"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#C4A46F]" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C4A46F]" />
          </span>
          <MessageSquare className="h-3.5 w-3.5 text-[#C4A46F]" />
          <span>Advisory Desk</span>
        </button>
      )}

      {/* Slide-Over Advisory Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#111827]/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Meridian Intake Advisor"
        >
          <div className="flex h-full w-full max-w-md flex-col border-l border-[rgba(17,24,39,0.16)] bg-[#F8F7F4] shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[rgba(17,24,39,0.12)] bg-[#111827] px-5 py-4 text-[#F8F7F4]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center border border-[#C4A46F]/60 bg-[#1B4332] text-[#C4A46F]">
                  <Compass className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-editorial text-lg leading-none">
                    Meridian Intake Advisor
                  </p>
                  <p className="mt-1 font-tabular text-[10px] tracking-[0.14em] text-[#C4A46F] uppercase">
                    Westlands Desk · Instant Triage
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                aria-label="Close advisory drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <span className="mb-1 text-[10px] tracking-[0.12em] text-[#4B5563] uppercase">
                    {m.role === "user" ? "You" : "Meridian Advisory"}
                  </span>
                  <div
                    className={`max-w-[90%] border px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "border-[#111827] bg-[#111827] text-[#F8F7F4]"
                        : "border-[rgba(17,24,39,0.14)] bg-white text-[#111827]"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === "assistant" && m.suggestedAction && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.suggestedAction === "consult" && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onPrefillConsult(m.suggestedPractice);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#1B4332] bg-[#1B4332] px-3 py-1.5 text-xs font-medium text-[#F8F7F4] hover:bg-[#111827]"
                        >
                          Pre-fill Consultation Brief
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {m.suggestedAction === "estimator" && (
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onOpenEstimator();
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#9A7B4F] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#EFECE6]"
                        >
                          Open Scope Estimator
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {m.suggestedAction === "portal" && (
                        <Link
                          href="/portal"
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 border border-[#111827] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#EFECE6]"
                        >
                          Open Client Portal
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-xs italic text-[#4B5563]">
                  Reviewing practice guidelines…
                </div>
              )}
            </div>

            {/* Suggested Executive Prompts */}
            <div className="border-t border-[rgba(17,24,39,0.1)] bg-[#EFECE6]/70 px-5 py-3">
              <p className="mb-2 text-[10px] tracking-[0.14em] text-[#4B5563] uppercase">
                Quick Inquiries
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="cursor-pointer border border-[rgba(17,24,39,0.16)] bg-white px-2.5 py-1 text-[11px] text-[#111827] transition-colors hover:border-[#1B4332] hover:text-[#1B4332]"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-[rgba(17,24,39,0.12)] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about fees, KRA audits, EAC expansion…"
                className="flex-1 border border-[rgba(17,24,39,0.16)] bg-[#F8F7F4] px-3 py-2.5 text-sm text-[#111827] outline-none focus:border-[#1B4332]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center bg-[#111827] text-[#F8F7F4] transition-colors hover:bg-[#1B4332] disabled:opacity-40"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
