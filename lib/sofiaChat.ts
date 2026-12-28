import { whatsappLink } from "@/lib/site";

/** Markers the model may emit for UI actions (stripped from displayed text). */

export const HANDOFF_MARKER = "[[HANDOFF]]";

const LEAD_REGEX = /\[\[LEAD:(\{[\s\S]*?\})\]\]/;
/** Raw WhatsApp links the model sometimes pastes — strip these; use the green button instead */
const WAME_URL_REGEX = /https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/[^\s)\]>"']+/gi;

export type ParsedLead = {
  name?: string;
  phone?: string;
  postcode?: string;
  interested_product?: string;
  configuration?: string;
  colour?: string;
  budget?: string;
  notes?: string;
};

export function stripMarkers(text: string): string {
  return text
    .replace(LEAD_REGEX, "")
    .replace(HANDOFF_MARKER, "")
    .replace(WAME_URL_REGEX, "")
    // Prefer the green button over raw phone numbers in chat copy
    .replace(/\b0?7784[\s.-]*347743\b/gi, "")
    .replace(/\+\s*44\s*7784[\s.-]*347743\b/gi, "")
    // Old number, in case the chatbot still mentions it
    .replace(/\b0?7784[\s.-]*123321\b/gi, "")
    .replace(/\+\s*44\s*7784[\s.-]*123321\b/gi, "")
    // Clean leftover "link:" / empty lines after URL strip
    .replace(/Here is the link[^\n.:]*[.:]?\s*/gi, "")
    .replace(/\s+on WhatsApp:?\s*$/i, " on WhatsApp.")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** True when the reply should show the green WhatsApp CTA */
export function shouldShowWhatsAppCta(rawText: string): boolean {
  return hasHandoff(rawText) || /whatsapp/i.test(rawText);
}

export function hasHandoff(text: string): boolean {
  return text.includes(HANDOFF_MARKER) || /https?:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(text);
}

/** Pre-filled message from a model-built wa.me link, if it has one */
function extractWhatsAppText(text: string): string | null {
  const match = text.match(/https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/[^\s)\]>"']+/i);
  if (!match) return null;
  try {
    const url = new URL(match[0]);
    return url.searchParams.get("text");
  } catch {
    return null;
  }
}

export function extractLead(text: string): ParsedLead | null {
  const match = text.match(LEAD_REGEX);
  if (!match?.[1]) return null;
  try {
    return JSON.parse(match[1]) as ParsedLead;
  } catch {
    console.warn("[sofia] failed to parse LEAD marker JSON");
    return null;
  }
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hi The Sofa Hub, I'd like help choosing a sofa (from the website chat).";

/**
 * WhatsApp handoff link. Always uses the site's current number (+44 7784 347743)
 * from lib/site, even if the model pasted a link with an older number.
 * Keeps the model's pre-filled summary when there is one.
 */
export function buildSofiaWhatsAppLink(rawReply?: string, summary?: string): string {
  const fromModel = rawReply ? extractWhatsAppText(rawReply) : null;
  const text = fromModel?.trim() || summary?.trim() || DEFAULT_WHATSAPP_MESSAGE;
  return whatsappLink(text);
}
