import { getAllProducts, getProductBySlug } from "@/lib/products";
import { getProductSpecs } from "@/lib/productSpecs";
import {
  DELIVERY_PLACEMENT,
  DELIVERY_TIMEFRAME,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  colourCategories,
} from "@/lib/site";
import type { ProductDimensions } from "@/lib/types";

/**
 * Builds Sofia's product catalogue context live from the site's own data
 * (Supabase via getAllProducts/getProductBySlug, plus lib/productSpecs.ts and lib/site.ts),
 * so price, colour, tagline or dimension changes on the site reach Sofia automatically.
 * Cached in memory for a few minutes per server instance.
 */

const TTL_MS = 5 * 60 * 1000;

let cache: { text: string; at: number } | null = null;
let inflight: Promise<string> | null = null;

const gbp = (n: number) => "£" + Math.round(n).toLocaleString("en-GB");

function filledDimensions(d: ProductDimensions | null | undefined): string | null {
  if (!d) return null;
  const labels: [keyof ProductDimensions, string][] = [
    ["width", "width/length"],
    ["depth", "depth"],
    ["height", "height"],
    ["seatHeight", "seat height"],
    ["seatDepth", "seat depth"],
    ["backRest", "back rest"],
    ["armHeight", "arm height"],
    ["notes", "other"],
    ["boxSize", "box size"],
  ];
  const parts = labels
    .map(([key, label]) => {
      const v = d[key]?.trim();
      return v ? label + " " + v : null;
    })
    .filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

async function buildCatalogue(): Promise<string> {
  const summaries = await getAllProducts();
  const details = await Promise.all(summaries.map((p) => getProductBySlug(p.slug).catch(() => null)));

  const lines: string[] = [];
  lines.push("# Live product catalogue (read from the website's own catalogue)");
  lines.push(
    "Contact: WhatsApp " + WHATSAPP_DISPLAY + " (wa.me/" + WHATSAPP_NUMBER + "). Delivery: free mainland UK delivery, delivered in " + DELIVERY_TIMEFRAME + ". Placement: " + DELIVERY_PLACEMENT
  );
  lines.push("Shop by colour on the site: " + colourCategories.map((c) => c.label).join(", ") + ".");
  lines.push("Models listed: " + summaries.length + ".");

  summaries.forEach((p, i) => {
    const d = details[i];
    lines.push("");
    lines.push("## " + p.name + " (" + p.slug + ")");
    if (p.tagline) lines.push("- Tagline: " + p.tagline);
    const description = d?.description || p.description;
    if (description) lines.push("- Description: " + description);
    if (p.design_type) lines.push("- Design type: " + p.design_type);
    lines.push("- From price: " + gbp(p.from_price));

    const variants = d?.variants?.length
      ? d.variants
          .filter((v) => v.in_stock)
          .map((v) => ({ label: v.label, price: v.price_gbp, dims: filledDimensions(v.dimensions) }))
      : Object.entries(p.variant_prices ?? {}).map(([label, price]) => ({ label, price, dims: null as string | null }));
    if (variants.length) {
      lines.push("- Configurations and prices:");
      for (const v of variants) {
        lines.push("  - " + v.label + ": " + gbp(v.price) + (v.dims ? " (dimensions: " + v.dims + ")" : ""));
      }
    } else {
      lines.push("- Configurations and prices: not listed; the team confirms on WhatsApp.");
    }

    const colours = (d?.colours?.length ? d.colours.map((c) => c.name) : p.colours.map((c) => c.name)).filter(Boolean);
    lines.push("- Colours: " + (colours.length ? colours.join(", ") : "confirm on WhatsApp"));

    const fabrics = d?.fabrics?.filter((f) => f.in_stock).map((f) => f.name) ?? [];
    if (fabrics.length) lines.push("- Fabrics: " + fabrics.join(", "));

    const extras = d?.extras?.filter((e) => e.in_stock) ?? [];
    if (extras.length) {
      lines.push("- Optional extras: " + extras.map((e) => e.name + " " + gbp(e.price_gbp)).join("; "));
    }

    if (p.slug === "verona-sofa") lines.push("- Back styles: Scatter Back or High Back.");

    const modelDims = filledDimensions(d?.dimensions ?? p.dimensions);
    if (modelDims) lines.push("- Dimensions: " + modelDims);

    const listed = d?.variants?.filter((v) => v.in_stock) ?? [];
    const unlisted = listed.filter((v) => !filledDimensions(v.dimensions)).map((v) => v.label);
    if (!modelDims && listed.length > 0 && unlisted.length === listed.length) {
      lines.push("- Dimensions: not confirmed yet. Do not quote or guess measurements; our team confirms exact dimensions on WhatsApp " + WHATSAPP_DISPLAY + ".");
    } else if (unlisted.length > 0 && (listed.length > unlisted.length || modelDims)) {
      lines.push("- Dimensions not confirmed for: " + unlisted.join(", ") + ". Do not quote or guess these; our team confirms them on WhatsApp " + WHATSAPP_DISPLAY + ".");
    }

    const specs = getProductSpecs(p.slug);
    const materials = specs?.materials?.trim();
    if (materials) lines.push("- Materials: " + materials);
  });

  const anyDims = summaries.some((p, i) => {
    const d = details[i];
    return (
      Boolean(filledDimensions(d?.dimensions ?? p.dimensions)) ||
      Boolean(d?.variants?.some((v) => filledDimensions(v.dimensions)))
    );
  });
  lines.push("");
  lines.push(
    anyDims
      ? "All dimensions are in centimetres (cm). Only quote dimensions that are listed above for that model or configuration. For any model or configuration whose dimensions are not listed, never guess; say our team confirms exact dimensions on WhatsApp " +
        WHATSAPP_DISPLAY +
        "."
      : "No dimensions are listed for any model. Never quote or guess measurements; our team confirms exact dimensions on WhatsApp."
  );

  return lines.join("\n");
}

export async function getSofiaCatalogue(): Promise<string> {
  const now = Date.now();
  if (cache && now - cache.at < TTL_MS) return cache.text;
  if (inflight) return inflight;
  inflight = buildCatalogue()
    .then((text) => {
      cache = { text, at: Date.now() };
      return text;
    })
    .catch((err) => {
      console.error("[sofia] catalogue build failed:", err);
      if (cache) return cache.text; // serve stale copy if a refresh fails
      return "# Live product catalogue\nThe catalogue could not be loaded just now. Do not quote any prices; say the team will confirm prices on WhatsApp.";
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
