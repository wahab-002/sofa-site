/**
 * Zero-downtime fallback: while GEMINI_API_KEY / CHAT_MODEL are not configured for this site,
 * forward Sofia requests to the previous standalone chatbot deployment on Vercel.
 */
const UPSTREAM = (process.env.CHATBOT_API_URL || "https://thesofahub-chatbot.vercel.app").replace(/\/+$/, "");

const UNAVAILABLE =
  "Sorry, the chat is temporarily unavailable. Please try again later, or continue with the team on WhatsApp.\n[[HANDOFF]]";

function isPlaceholder(value: string | undefined): boolean {
  const v = (value || "").trim().toLowerCase();
  return !v || v.includes("your-key") || v.includes("your_api") || v === "changeme";
}

/** True when Sofia can run natively inside this site. */
export function isSofiaConfigured(): boolean {
  return !isPlaceholder(process.env.GEMINI_API_KEY) && Boolean(process.env.CHAT_MODEL?.trim());
}

function clientIpHeaders(request: Request): Record<string, string> {
  const forwarded = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
  return forwarded ? { "x-forwarded-for": forwarded } : {};
}

export async function proxyChat(request: Request, body: string): Promise<Response> {
  try {
    const upstream = await fetch(`${UPSTREAM}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...clientIpHeaders(request) },
      body,
      cache: "no-store",
    });
    const contentType = upstream.headers.get("content-type") || "text/plain; charset=utf-8";
    if (!upstream.ok) {
      const text = await upstream.text().catch(() => "");
      return new Response(text || JSON.stringify({ error: UNAVAILABLE }), {
        status: upstream.status,
        headers: { "Content-Type": contentType, "Cache-Control": "no-store" },
      });
    }
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[sofia] chat fallback proxy failed:", err);
    return Response.json({ error: UNAVAILABLE }, { status: 502 });
  }
}

export async function proxyLead(request: Request, body: string): Promise<Response> {
  try {
    const upstream = await fetch(`${UPSTREAM}/api/lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...clientIpHeaders(request) },
      body,
      cache: "no-store",
    });
    const text = await upstream.text().catch(() => "");
    return new Response(text || JSON.stringify({ ok: upstream.ok }), {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[sofia] lead fallback proxy failed:", err);
    return Response.json(
      { error: "Could not save your details just now. Please try WhatsApp instead." },
      { status: 502 }
    );
  }
}
