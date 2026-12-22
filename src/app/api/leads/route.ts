import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabaseServer();
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage");
    const q = searchParams.get("q")?.trim().toLowerCase();

    let query = supabase
      .from("corporate_leads")
      .select("*")
      .order("created_at", { ascending: false });

    if (stage && stage !== "All") {
      query = query.eq("stage", stage);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    let leads = data ?? [];
    if (q) {
      leads = leads.filter(
        (l) =>
          l.company_name?.toLowerCase().includes(q) ||
          l.contact_name?.toLowerCase().includes(q) ||
          l.ref_code?.toLowerCase().includes(q) ||
          l.practice_area?.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ leads });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load leads" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const company_name = String(body.company_name || "").trim();
    const contact_name = String(body.contact_name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const practice_area = String(body.practice_area || "Corporate Strategy & EAC Expansion").trim();
    const company_size = String(body.company_size || "50–250").trim();
    const budget_tier = String(body.budget_tier || "KSh 750,000 – 1,500,000").trim();
    const preferred_date = String(body.preferred_date || "2027-01-08").trim();
    const preferred_slot = String(body.preferred_slot || "11:00 AM EAT").trim();
    const brief = String(body.brief || "").trim();

    if (!company_name || !contact_name || !email || !phone) {
      return NextResponse.json(
        { error: "Company name, contact name, work email, and phone are required." },
        { status: 400 }
      );
    }

    const estimated_ksh =
      typeof body.estimated_ksh === "number" && body.estimated_ksh > 0
        ? Math.round(body.estimated_ksh)
        : budget_tier.includes("1,500,000+")
          ? 1850000
          : budget_tier.includes("750,000 – 1,500,000")
            ? 1100000
            : 620000;

    const randomSuffix = Math.floor(200 + Math.random() * 799);
    const ref_code = `MEA-2026-${randomSuffix}`;

    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("corporate_leads")
      .insert({
        ref_code,
        company_name,
        contact_name,
        email,
        phone,
        practice_area,
        company_size,
        budget_tier,
        preferred_date,
        preferred_slot,
        estimated_ksh,
        brief,
        stage: "New",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Non-blocking n8n webhook notification (4s timeout)
    const webhookUrl = process.env.N8N_CORPORATE_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: "corporate_lead_created",
            lead: data,
            source: "meridian-east-africa-web",
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
      } catch {
        // Non-blocking: lead is already persisted in Supabase
      }
    }

    const whatsappText = encodeURIComponent(
      `Hello Meridian East Africa, I just booked a discovery consultation (${ref_code}) for ${company_name} regarding ${practice_area}. Preferred slot: ${preferred_date} at ${preferred_slot}.`
    );
    const whatsappUrl = `https://wa.me/254113196070?text=${whatsappText}`;

    return NextResponse.json(
      { lead: data, ref_code, whatsappUrl },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit consultation" },
      { status: 500 }
    );
  }
}
