const UPSTREAM = (process.env.CHATBOT_API_URL || "https://thesofahub-chatbot.vercel.app").replace(/\/+$/, "");

const UNAVAILABLE =
  "Sorry, the chat is temporarily unavailable. Please try again later, or continue with the team on WhatsApp.\n[[HANDOFF]]";

/** Client IP as seen by this site, forwarded so the chatbot's per-IP rate limit still applies per visitor. */
function clientIpHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {};
  const forwarded = request.headers.get("x-forwarded-for");
  const real = request.headers.get("x-real-ip");
  if (forwarded) headers["x-forwarded-for"] = forwarded;
  else if (real) headers["x-forwarded-for"] = real;
  return headers;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Streaming proxy: browser -> /api/chat (this site) -> Sofia chatbot on Vercel.
 * Avoids the chatbot's missing CORS headers and keeps the upstream URL server-side.
 */
export async function POST(request: Request) {
  let body: string;
  try {
    body = await request.text();
  } catch {
    return Response.json({ error: "Something went wrong reading your message. Please try again." }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${UPSTREAM}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...clientIpHeaders(request) },
      body,
      cache: "no-store",
      signal: request.signal,
    });

    const contentType = upstream.headers.get("content-type") || "text/plain; charset=utf-8";

    // Errors from the chatbot are JSON ({ error }) — pass status and body through unchanged.
    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text().catch(() => "");
      if (!upstream.ok) {
        return new Response(text || JSON.stringify({ error: UNAVAILABLE }), {
          status: upstream.status,
          headers: { "Content-Type": contentType, "Cache-Control": "no-store" },
        });
      }
    }

    // Stream the text/plain reply straight through, chunk by chunk.
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[sofia] chat proxy failed:", err);
    return Response.json({ error: UNAVAILABLE }, { status: 502 });
  }
}
