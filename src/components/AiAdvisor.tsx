"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Send, ArrowUpRight, Compass, ChevronDown, ChevronUp } from "lucide-react";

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
  const [showPrompts, setShowPrompts] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Good day. I am Meridian East Africa's intake advisor. Ask about our KRA/EAC compliance mandates, KSh fee ranges, AI workflow retainers, or partner availability in Westlands.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener("meridian:open-advisor", handleOpen);
    return () => window.removeEventListener("meridian:open-advisor", handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setShowPrompts(false);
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
          id: "a-" + Date.now(),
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
          id: "e-" + Date.now(),
          role: "assistant",
          text: "Our intake desk is momentarily busy. You can schedule directly in the Consultation Scheduler below or message us on WhatsApp (+254 113 196 070).",
          suggestedAction: "consult",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D0D0D]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Meridian Intake Advisor"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-[rgba(13,13,13,0.2)] bg-[#F9F8F5] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[rgba(13,13,13,0.12)] bg-[#0D0D0D] px-4 py-3 text-[#F9F8F5]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center border border-[#9BB8EA]/50 bg-[#1D3E8A]">
              <Compass className="h-4 w-4 text-[#9BB8EA]" />
            </span>
            <div>
              <h2 className="font-editorial text-lg leading-none">
                Meridian Intake Advisor
              </h2>
              <p className="mt-1 font-tabular text-[10px] tracking-[0.12em] text-[#9BB8EA] uppercase">
                Westlands Desk · Instant Triage
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close advisor drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={"flex flex-col " + (msg.role === "user" ? "items-end" : "items-start")}
            >
              <div
                className={
                  "max-w-[90%] px-3.5 py-2.5 text-[13px] leading-relaxed " +
                  (msg.role === "user"
                    ? "bg-[#0D0D0D] text-[#F9F8F5]"
                    : "border border-[rgba(13,13,13,0.12)] bg-white text-[#0D0D0D]")
                }
              >
                {msg.text}
              </div>

              {msg.role === "assistant" && msg.suggestedAction && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {msg.suggestedAction === "consult" && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onPrefillConsult(msg.suggestedPractice);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 bg-[#1D3E8A] px-3 py-1.5 text-[11px] font-medium text-[#F9F8F5] hover:bg-[#0D0D0D]"
                    >
                      Pre-fill Consultation Brief
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                  {msg.suggestedAction === "estimator" && (
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onOpenEstimator();
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 bg-[#1D3E8A] px-3 py-1.5 text-[11px] font-medium text-[#F9F8F5] hover:bg-[#0D0D0D]"
                    >
                      Open Scope Estimator
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                  {msg.suggestedAction === "portal" && (
                    <Link
                      href="/portal"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 bg-[#1D3E8A] px-3 py-1.5 text-[11px] font-medium text-[#F9F8F5] hover:bg-[#0D0D0D]"
                    >
                      Open Client Portal
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="inline-flex items-center gap-2 border border-[rgba(13,13,13,0.12)] bg-white px-3.5 py-2 text-xs text-[#4A4E57]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1D3E8A]" />
              Reviewing Meridian practice benchmarks…
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-[rgba(13,13,13,0.1)] bg-[#F1EFEA]/70 px-4 py-2">
          <button
            type="button"
            onClick={() => setShowPrompts((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between text-[10px] font-medium tracking-[0.12em] text-[#4A4E57] uppercase hover:text-[#0D0D0D]"
          >
            <span>Quick Inquiries</span>
            {showPrompts ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
          {showPrompts && (
            <div className="mt-2 flex flex-wrap gap-1.5 pb-1">
              {STARTER_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="cursor-pointer border border-[rgba(13,13,13,0.16)] bg-white px-2.5 py-1 text-[11px] text-[#0D0D0D] transition-colors hover:border-[#1D3E8A] hover:bg-[#1D3E8A] hover:text-[#F9F8F5]"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex shrink-0 items-center gap-2 border-t border-[rgba(13,13,13,0.12)] bg-white p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about fees, KRA audits, EAC expansion…"
            className="flex-1 border border-[rgba(13,13,13,0.18)] bg-[#F9F8F5] px-3 py-2 text-xs text-[#0D0D0D] outline-none focus:border-[#1D3E8A]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center bg-[#0D0D0D] text-[#F9F8F5] transition-colors hover:bg-[#1D3E8A] disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}