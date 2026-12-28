const UPSTREAM = (process.env.CHATBOT_API_URL || "https://thesofahub-chatbot.vercel.app").replace(/\/+$/, "");

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Proxy lead capture from the Sofia widget to the chatbot's /api/lead on Vercel. */
export async function POST(request: Request) {
  let body: string;
  try {
    body = await request.text();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const forwarded = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
  if (forwarded) headers["x-forwarded-for"] = forwarded;

  try {
    const upstream = await fetch(`${UPSTREAM}/api/lead`, {
      method: "POST",
      headers,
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
    console.error("[sofia] lead proxy failed:", err);
    return Response.json(
      { error: "Could not save your details just now. Please try WhatsApp instead." },
      { status: 502 }
    );
  }
}
