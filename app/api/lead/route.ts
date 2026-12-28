import { NextResponse } from "next/server";
import { isSofiaConfigured, proxyLead } from "@/lib/sofia/fallback-proxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LeadPayload = {
  timestamp?: string;
  name: string;
  phone: string;
  postcode?: string;
  interested_product?: string;
  configuration?: string;
  colour?: string;
  budget?: string;
  notes?: string;
};

/**
 * POST /api/lead — forwards lead fields to LEADS_WEBHOOK_URL (e.g. Google Apps Script / Zapier).
 * If the webhook is unset, logs a warning and still returns success so the chat UX is not blocked.
 * While Sofia is not configured natively (no GEMINI_API_KEY / CHAT_MODEL), falls back to the
 * previous standalone chatbot deployment so leads keep going wherever they went before.
 */
export async function POST(request: Request) {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isSofiaConfigured()) {
    return proxyLead(request, raw);
  }

  let body: LeadPayload;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const phone = (body.phone || "").trim();
  if (!name || !phone) {
    return NextResponse.json({ error: "Name and phone are required." }, { status: 400 });
  }

  const payload: LeadPayload = {
    timestamp: body.timestamp || new Date().toISOString(),
    name,
    phone,
    postcode: (body.postcode || "").trim(),
    interested_product: (body.interested_product || "").trim(),
    configuration: (body.configuration || "").trim(),
    colour: (body.colour || "").trim(),
    budget: (body.budget || "").trim(),
    notes: (body.notes || "").trim(),
  };

  const webhookUrl = process.env.LEADS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn("[lead] LEADS_WEBHOOK_URL is not set — lead was NOT forwarded. Payload:", JSON.stringify(payload));
    return NextResponse.json({ ok: true, forwarded: false, warning: "LEADS_WEBHOOK_URL not configured" });
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("[lead] webhook failed:", res.status, text);
      return NextResponse.json(
        { error: "Could not save your details just now. Please try WhatsApp instead." },
        { status: 502 }
      );
    }
    return NextResponse.json({ ok: true, forwarded: true });
  } catch (err) {
    console.error("[lead] webhook request error:", err);
    return NextResponse.json(
      { error: "Could not save your details just now. Please try WhatsApp instead." },
      { status: 502 }
    );
  }
}
