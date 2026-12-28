import { GoogleGenAI } from "@google/genai";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

/** Classified LLM failures — route maps these to user-safe responses */
export type LlmErrorCode =
  | "missing_config"
  | "auth"
  | "rate_limit"
  | "upstream";

export class LlmError extends Error {
  readonly code: LlmErrorCode;

  constructor(code: LlmErrorCode, message: string) {
    super(message);
    this.name = "LlmError";
    this.code = code;
  }
}

function isPlaceholderKey(key: string): boolean {
  const k = key.toLowerCase();
  return (
    !key ||
    k.includes("your-key") ||
    k.includes("your_api") ||
    k === "changeme"
  );
}

function getStatus(err: unknown): number | undefined {
  if (!err || typeof err !== "object") return undefined;
  const e = err as {
    status?: number;
    statusCode?: number;
    code?: number | string;
    error?: { code?: number | string };
  };
  if (typeof e.status === "number") return e.status;
  if (typeof e.statusCode === "number") return e.statusCode;
  if (typeof e.code === "number") return e.code;
  if (typeof e.error?.code === "number") return e.error.code;
  if (typeof e.code === "string" && /^\d+$/.test(e.code)) return Number(e.code);
  return undefined;
}

function errorBlob(err: unknown): string {
  if (err instanceof Error) {
    return `${err.message}\n${err.stack ?? ""}\n${JSON.stringify(err)}`;
  }
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

function classifyError(err: unknown): LlmError {
  if (err instanceof LlmError) return err;

  const status = getStatus(err);
  const msg = err instanceof Error ? err.message : String(err);
  const blob = errorBlob(err).toLowerCase();

  // Free-tier / quota / temporary overload (Gemini often returns 503 "high demand")
  if (
    status === 429 ||
    status === 503 ||
    blob.includes("resource_exhausted") ||
    blob.includes("rate limit") ||
    blob.includes("quota") ||
    blob.includes("high demand") ||
    blob.includes("unavailable") ||
    blob.includes('"code":503') ||
    blob.includes('"code": 503') ||
    blob.includes("service unavailable")
  ) {
    return new LlmError("rate_limit", msg);
  }

  if (
    status === 401 ||
    status === 403 ||
    blob.includes("api key") ||
    blob.includes("permission_denied") ||
    blob.includes("unauthenticated") ||
    (blob.includes("invalid_argument") && blob.includes("key"))
  ) {
    return new LlmError("auth", msg);
  }

  return new LlmError("upstream", msg);
}

/**
 * Convert chat history to Gemini `contents`.
 * Gemini roles are `user` / `model`; history should start with a user turn.
 */
function toGeminiContents(messages: ChatMessage[]) {
  const firstUser = messages.findIndex((m) => m.role === "user");
  const slice = firstUser >= 0 ? messages.slice(firstUser) : [];

  const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [];

  for (const msg of slice) {
    const role = msg.role === "assistant" ? "model" : "user";
    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      last.parts[0].text += `\n\n${msg.content}`;
    } else {
      contents.push({ role, parts: [{ text: msg.content }] });
    }
  }

  return contents;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Stream a chat reply from the configured Gemini model.
 * Provider-specific: swap this file to change backends later.
 */
export async function* streamChatReply(options: {
  systemPrompt: string;
  messages: ChatMessage[];
}): AsyncGenerator<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const model = process.env.CHAT_MODEL?.trim() || "";

  if (isPlaceholderKey(apiKey)) {
    console.error(
      "[llm] GEMINI_API_KEY is missing or still a placeholder — set a real key in .env.local"
    );
    throw new LlmError("missing_config", "GEMINI_API_KEY not configured");
  }

  if (!model) {
    console.error(
      "[llm] CHAT_MODEL is not set — add a model id from Google AI Studio to .env.local"
    );
    throw new LlmError("missing_config", "CHAT_MODEL not configured");
  }

  const contents = toGeminiContents(options.messages);
  if (contents.length === 0) {
    throw new LlmError("upstream", "No user messages to send");
  }

  const ai = new GoogleGenAI({ apiKey });
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction: options.systemPrompt,
          maxOutputTokens: 1024,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) yield text;
      }
      return;
    } catch (err) {
      lastError = err;
      const classified = classifyError(err);

      // Retry transient overload a couple of times
      if (classified.code === "rate_limit" && attempt < maxAttempts) {
        const delayMs = attempt * 800;
        console.warn(
          `[llm] Gemini busy (attempt ${attempt}/${maxAttempts}), retrying in ${delayMs}ms…`
        );
        await sleep(delayMs);
        continue;
      }

      if (classified.code === "auth" || classified.code === "missing_config") {
        console.error("[llm] authentication/config error:", classified.message);
      } else if (classified.code === "rate_limit") {
        console.error("[llm] rate limited / busy on Gemini:", classified.message);
      } else {
        console.error("[llm] upstream error:", classified.message);
      }
      throw classified;
    }
  }

  throw classifyError(lastError);
}

/** Map LlmError codes to short user-facing copy (no secrets / config details). */
export function userFacingLlmError(err: unknown): {
  message: string;
  httpStatus: number;
} {
  const code = err instanceof LlmError ? err.code : classifyError(err).code;

  switch (code) {
    case "rate_limit":
      return {
        message: "Sofia is busy right now, please try again in a minute",
        httpStatus: 429,
      };
    case "missing_config":
    case "auth":
      return {
        message:
          "Sorry, the chat is temporarily unavailable. Please try again later, or continue with the team on WhatsApp.\n[[HANDOFF]]",
        httpStatus: 503,
      };
    default:
      return {
        message:
          "Sorry, I couldn't reach the assistant just now. Please try again in a moment, or continue with the team on WhatsApp.\n[[HANDOFF]]",
        httpStatus: 502,
      };
  }
}
