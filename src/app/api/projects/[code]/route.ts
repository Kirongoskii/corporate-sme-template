import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const normalized = code.trim().toUpperCase();
    const supabase = getSupabaseServer();

    const { data, error } = await supabase
      .from("corporate_projects")
      .select("*")
      .eq("code", normalized)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json(
        { error: `Engagement code "${normalized}" was not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({ project: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch engagement" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const normalized = code.trim().toUpperCase();
    const body = await req.json();
    const supabase = getSupabaseServer();

    const { data: existing, error: findErr } = await supabase
      .from("corporate_projects")
      .select("*")
      .eq("code", normalized)
      .maybeSingle();

    if (findErr) {
      return NextResponse.json({ error: findErr.message }, { status: 500 });
    }
    if (!existing) {
      return NextResponse.json(
        { error: `Engagement "${normalized}" not found.` },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {};

    if (typeof body.status === "string" && body.status.trim()) {
      updates.status = body.status.trim();
    }
    if (typeof body.progress_pct === "number") {
      updates.progress_pct = Math.max(0, Math.min(100, Math.round(body.progress_pct)));
    }
    if (typeof body.next_milestone === "string" && body.next_milestone.trim()) {
      updates.next_milestone = body.next_milestone.trim();
    }
    if (typeof body.next_milestone_date === "string" && body.next_milestone_date.trim()) {
      updates.next_milestone_date = body.next_milestone_date.trim();
    }
    if (Array.isArray(body.deliverables)) {
      updates.deliverables = body.deliverables;
    }

    if (body.newMessage && typeof body.newMessage.text === "string" && body.newMessage.text.trim()) {
      const now = new Date();
      const eatFormatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Nairobi",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const parts = eatFormatter.formatToParts(now);
      const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
      const timestamp = `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")} EAT`;

      const currentMessages = Array.isArray(existing.messages) ? existing.messages : [];
      const appended = {
        id: `m-${Date.now()}`,
        sender: String(body.newMessage.sender || "Client Executive").trim(),
        role: String(body.newMessage.role || "Client").trim(),
        text: body.newMessage.text.trim(),
        at: timestamp,
      };
      updates.messages = [...currentMessages, appended];
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ project: existing });
    }

    const { data: updated, error: updErr } = await supabase
      .from("corporate_projects")
      .update(updates)
      .eq("code", normalized)
      .select()
      .single();

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    return NextResponse.json({ project: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update engagement" },
      { status: 500 }
    );
  }
}
