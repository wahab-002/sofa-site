import { buildSystemPrompt } from "@/lib/sofia/prompt";
import { streamChatReply, userFacingLlmError, type ChatMessage } from "@/lib/sofia/llm";
import { checkRateLimit, getClientIp } from "@/lib/sofia/rate-limit";
import { isSofiaConfigured, proxyChat } from "@/lib/sofia/fallback-proxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY = 10;

function friendlyError(message: string, status = 400): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * POST /api/chat — Sofia runs natively in this site (Gemini via GEMINI_API_KEY + CHAT_MODEL).
 * If those env vars are not configured yet, falls back to the previous standalone chatbot on Vercel.
 */
export async function POST(request: Request) {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return friendlyError("Something went wrong reading your message. Please try again.");
  }

  if (!isSofiaConfigured()) {
    console.warn("[sofia] GEMINI_API_KEY / CHAT_MODEL not configured — using fallback chatbot deployment.");
    return proxyChat(request, raw);
  }

  const ip = getClientIp(request);
  const { allowed } = checkRateLimit(ip);
  if (!allowed) {
    return friendlyError(
      "You've sent quite a few messages — please try again in about an hour. Or continue with the team on WhatsApp.\n[[HANDOFF]]"
    );
  }

  let body: { messages?: ChatMessage[]; whatsappOptOut?: boolean };
  try {
    body = JSON.parse(raw);
  } catch {
    return friendlyError("Something went wrong reading your message. Please try again.");
  }

  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return friendlyError("Please send a message to continue.");
  }

  const recent = messages.slice(-MAX_HISTORY);
  for (const msg of recent) {
    if (!msg || (msg.role !== "user" && msg.role !== "assistant") || typeof msg.content !== "string") {
      return friendlyError("Invalid message format. Please try again.");
    }
    if (msg.role === "user" && msg.content.length > MAX_MESSAGE_LENGTH) {
      return friendlyError(`Messages need to be ${MAX_MESSAGE_LENGTH} characters or fewer. Please shorten your message.`);
    }
  }

  try {
    let systemPrompt = await buildSystemPrompt();
    if (body.whatsappOptOut) {
      systemPrompt += `

SESSION FLAG: The customer has declined WhatsApp / the green handoff button in this chat.
Do NOT emit [[HANDOFF]]. Do not push WhatsApp. Keep helping from the knowledge base; for unlisted facts say you cannot invent them without guessing.`;
    }
    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const text of streamChatReply({ systemPrompt, messages: recent })) {
            controller.enqueue(encoder.encode(text));
          }
          controller.close();
        } catch (err) {
          const { message } = userFacingLlmError(err);
          controller.enqueue(encoder.encode(`\n\n${message}`));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    const { message, httpStatus } = userFacingLlmError(err);
    return friendlyError(message, httpStatus);
  }
}
