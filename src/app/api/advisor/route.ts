import { NextRequest, NextResponse } from "next/server";

interface AdvisorResponse {
  reply: string;
  suggestedPractice?: string;
  suggestedAction?: "consult" | "estimator" | "portal";
}

function deterministicAdvisor(message: string): AdvisorResponse {
  const q = message.toLowerCase();

  if (q.includes("kra") || q.includes("tax") || q.includes("etims") || q.includes("vat") || q.includes("compliance") || q.includes("cbk")) {
    return {
      reply:
        "Our KRA Tax & Regulatory Compliance practice (led by Grace Muthoni, CFA) handles multi-entity eTIMS reconciliation, stalled VAT credit recovery, EAC Rules-of-Origin certification, and CBK/CMA regulatory filings. Typical engagements run 4–8 weeks starting from KSh 480,000. On our Rift Valley Agro-Processing mandate, we recovered KSh 14.2M in verified VAT credits in 7 weeks. Would you like to estimate a scope or schedule a confidential Westlands or Zoom discovery call?",
      suggestedPractice: "KRA Tax & Regulatory Compliance",
      suggestedAction: "consult",
    };
  }

  if (q.includes("price") || q.includes("cost") || q.includes("fee") || q.includes("ksh") || q.includes("budget") || q.includes("retainer")) {
    return {
      reply:
        "Meridian East Africa structures mandates transparently in KSh (or USD for DFI-backed groups): KRA Tax & Regulatory starts from KSh 480,000 (4–8 wks), Digital & AI Workflow Transformation from KSh 520,000 (4–7 wks), Corporate Strategy & EAC Expansion from KSh 650,000 (6–10 wks), and Supply Chain & Capital Advisory from KSh 780,000 (6–12 wks). Optional AI and automation retainers run KSh 85,000–240,000/month depending on team size. You can model an exact range in our Scope Estimator below.",
      suggestedAction: "estimator",
    };
  }

  if (q.includes("ai") || q.includes("workflow") || q.includes("automat") || q.includes("n8n") || q.includes("m-pesa") || q.includes("erp") || q.includes("digital")) {
    return {
      reply:
        "Our Digital & AI Workflow Transformation practice (led by Dr. Faith Wambui) replaces manual Kenyan SME bottlenecks—such as M-Pesa/ERP invoice reconciliation, WhatsApp client intake, and credit underwriting—with audited automated workflows and AI assistants. For Kilimani FinTech Group, we compressed SME credit turnaround from 48 hours to 19 minutes in 6 weeks. Typical investment starts from KSh 520,000.",
      suggestedPractice: "Digital & AI Workflow Transformation",
      suggestedAction: "estimator",
    };
  }

  if (q.includes("supply") || q.includes("mombasa") || q.includes("capital") || q.includes("dfi") || q.includes("fund") || q.includes("logistics") || q.includes("cold")) {
    return {
      reply:
        "Our Supply Chain & Capital Advisory desk (led by Peter Njoroge, MBA) specializes in Mombasa–Nairobi–Kampala corridor economics, cold-chain utilization, and DFI-grade financial modeling. Recently we structured a USD 3.8M DFI expansion facility for Mombasa Cold-Chain Logistics while lifting utilization from 64% to 89%. Engagements typically run 6–12 weeks from KSh 780,000.",
      suggestedPractice: "Supply Chain & Capital Advisory",
      suggestedAction: "consult",
    };
  }

  if (q.includes("eac") || q.includes("uganda") || q.includes("rwanda") || q.includes("kigali") || q.includes("tanzania") || q.includes("ethiopia") || q.includes("expand") || q.includes("strategy")) {
    return {
      reply:
        "We operate active advisory desks across Nairobi HQ, Mombasa, Kigali, Kampala, Dar es Salaam, and Addis Ababa. Our Corporate Strategy & EAC Expansion practice structures cross-border subsidiaries, transfer-pricing frameworks, and 3-year regional operating plans in 6–10 weeks (starting from KSh 650,000). Shall I pre-fill a discovery consultation for your regional expansion brief?",
      suggestedPractice: "Corporate Strategy & EAC Expansion",
      suggestedAction: "consult",
    };
  }

  if (q.includes("portal") || q.includes("track") || q.includes("status") || q.includes("mea-2026")) {
    return {
      reply:
        "Active Meridian clients can track live milestones, deliverables, and message their Lead Partner directly in our Client Engagement Portal (/portal). You can preview a live mandate using demo code MEA-2026-001 (Rift Valley Agro-Processing), MEA-2026-002, or MEA-2026-003.",
      suggestedAction: "portal",
    };
  }

  if (q.includes("sla") || q.includes("timeline") || q.includes("how long") || q.includes("westlands") || q.includes("office")) {
    return {
      reply:
        "Meridian East Africa is headquartered at Delta Corner, Westlands, Nairobi. Our partner-led service guarantees a written scope memo within 48 hours of your discovery call, weekly board-ready progress updates via our Client Portal, and fixed-milestone delivery (4–12 weeks depending on scope, with 2–3 week rapid sprints available). You can book a 9:00 AM–4:00 PM EAT slot directly on this page.",
      suggestedAction: "consult",
    };
  }

  return {
    reply:
      "Welcome to Meridian East Africa (Delta Corner, Westlands, Nairobi). We advise Kenyan and East African SMEs across four practices: Corporate Strategy & EAC Expansion, KRA Tax & Regulatory Compliance, Digital & AI Workflow Transformation, and Supply Chain & Capital Advisory. Ask me about KSh engagement fees, KRA/eTIMS audits, regional expansion, or click below to estimate your scope or book a partner discovery call.",
    suggestedAction: "estimator",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const fallback = deterministicAdvisor(message);
    const geminiKey = process.env.GEMINI_API_KEY;

    if (geminiKey) {
      try {
        const systemPrompt =
          "You are the executive intake advisor for Meridian East Africa, a premier Nairobi corporate advisory consultancy at Delta Corner, Westlands (+254 113 196 070, advisory@meridianeastafrica.co.ke). Answer concisely (3-4 sentences max) in an authoritative, warm editorial tone. Cover our 4 practices (Corporate Strategy & EAC Expansion from KSh 650k, KRA Tax & Regulatory Compliance from KSh 480k, Digital & AI Workflow Transformation from KSh 520k, Supply Chain & Capital Advisory from KSh 780k), 6 hubs (Nairobi HQ, Mombasa, Kigali, Kampala, Dar es Salaam, Addis Ababa), and 48-hour proposal SLA. Never invent fake credentials.";
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemPrompt}\n\nClient question: ${message}` }],
                },
              ],
            }),
          }
        );
        if (res.ok) {
          const json = await res.json();
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (typeof text === "string" && text.trim()) {
            return NextResponse.json({
              reply: text.trim(),
              suggestedPractice: fallback.suggestedPractice,
              suggestedAction: fallback.suggestedAction,
            });
          }
        }
      } catch {
        // Fall through cleanly to deterministic engine
      }
    }

    return NextResponse.json(fallback);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Advisor error" },
      { status: 500 }
    );
  }
}
