/** Cookie-consent + GA4 helpers (client-side only). */

export const CONSENT_STORAGE_KEY = "tsh_cookie_consent";
export type ConsentChoice = "accepted" | "rejected";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

export function readConsent(): ConsentChoice | null {
  try {
    const v = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "accepted" || v === "rejected" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    /* storage unavailable: choice applies to this page view only */
  }
}

/** Inject gtag.js. Only ever called after the visitor clicks Accept. */
export function loadGa4(measurementId: string) {
  if (!measurementId || typeof window === "undefined") return;
  window[`ga-disable-${measurementId}`] = false;
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", measurementId);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  s.id = "ga4-gtag";
  document.head.appendChild(s);
}

/** Stop GA4 after a visitor changes their mind and clear its first-party cookies. */
export function disableGa4(measurementId: string) {
  if (typeof window === "undefined") return;
  if (measurementId) window[`ga-disable-${measurementId}`] = true;
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.replace(/^www\./, "")}`];
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (name === "_ga" || name.startsWith("_ga_") || name === "_gid") {
      for (const d of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      }
    }
  }
}

export type WhatsAppEventParams = { product: string; combination: string; colour: string };

/** Pull product / combination / colour out of a wa.me link's prefilled order message. */
export function parseWhatsAppHref(href: string): WhatsAppEventParams {
  let text = "";
  try {
    text = new URL(href).searchParams.get("text") ?? "";
  } catch {
    /* ignore */
  }
  const line = (re: RegExp) => {
    const m = text.match(re);
    return m ? m[1].replace(/^[•\s]+/, "").trim() : "";
  };
  const product = line(/order the (.+?)\.?(?:\n|$)/i) || line(/Sofa:\s*(.+)/i);
  const combo = line(/Configuration:\s*(.+)/i) || line(/Size:\s*(.+)/i);
  const style = line(/(?:Back )?Style:\s*(.+)/i);
  const colour = line(/Colour:\s*(.+)/i);
  return {
    product: product || "not_set",
    combination: combo ? (style ? `${combo} (${style})` : combo) : "not_set",
    colour: colour || "not_set",
  };
}

export function trackWhatsAppClick(href: string) {
  if (typeof window === "undefined" || !window.gtag || readConsent() !== "accepted") return;
  const params = parseWhatsAppHref(href);
  window.gtag("event", "whatsapp_click", {
    ...params,
    link_url: href.split("?")[0],
    page_path: window.location.pathname,
    transport_type: "beacon",
  });
}
