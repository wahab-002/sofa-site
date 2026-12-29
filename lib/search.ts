import type { ProductSummary } from "./types";
import { GUIDES } from "./guides";
import { colourCategories, designCategories, sizeCategories } from "./site";
import { defaultProductHref } from "./shopStorage";

export type SearchDoc = {
  id: string;
  type: "product" | "collection" | "guide" | "page";
  title: string;
  subtitle?: string;
  href: string;
  image?: string | null;
  price?: number;
  /** Extra words that should match (colours, sizes, styles, synonyms). */
  keywords: string[];
};


export function buildSearchIndex(products: ProductSummary[]): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const p of products) {
    const sizes = Object.keys(p.variant_prices ?? {});
    docs.push({
      id: `product:${p.slug}`,
      type: "product",
      title: p.name,
      subtitle: p.tagline,
      href: defaultProductHref(p.slug, p.href),
      image: p.image?.url ?? null,
      price: p.from_price,
      keywords: [
        p.slug.replace(/-/g, " "),
        p.design_type.replace(/-/g, " "),
        p.description ?? "",
        p.has_corner ? "corner sofa" : "",
        ...p.colours.map((c) => c.name),
        ...sizes,
        ...sizes.map((s) => s.replace(/\+/g, " plus ")),
      ],
    });
  }

  docs.push({
    id: "collection:all",
    type: "collection",
    title: "All Sofas",
    subtitle: "Browse the full range",
    href: "/shop/all",
    keywords: ["shop", "sofas", "collection", "range", "all"],
  });
  for (const d of designCategories) {
    docs.push({
      id: `collection:design:${d.slug}`,
      type: "collection",
      title: d.label,
      subtitle: d.desc,
      href: `/shop/${d.slug}`,
      image: d.image,
      keywords: [d.slug.replace(/-/g, " "), "collection", "style", d.slug.includes("3-2-1") ? "3 plus 2 plus 1 full set" : "", d.slug.includes("3-2-") ? "3 plus 2 set" : ""],
    });
  }
  for (const s of sizeCategories) {
    docs.push({
      id: `collection:size:${s.slug}`,
      type: "collection",
      title: s.linkLabel,
      subtitle: s.desc,
      href: `/shop/size/${s.slug}`,
      keywords: [s.label, `${s.seats} seater`, `${s.seats} seat`, "size"],
    });
  }
  for (const c of colourCategories) {
    docs.push({
      id: `collection:colour:${c.slug}`,
      type: "collection",
      title: `${c.label} Sofas`,
      subtitle: "Shop by colour",
      href: `/shop/colour/${c.slug}`,
      keywords: [c.label, "colour", "color", c.label === "Grey" ? "gray light grey dark grey" : "", c.label === "Green" ? "olive" : ""],
    });
  }

  for (const g of GUIDES) {
    docs.push({
      id: `guide:${g.slug}`,
      type: "guide",
      title: g.title,
      subtitle: g.category,
      href: `/guides/${g.slug}`,
      image: g.featuredImage,
      keywords: [g.description, g.category, "guide", "advice"],
    });
  }

  const pages: [string, string, string, string[]][] = [
    ["guides", "Buying Guides", "Sofa buying advice and guides", ["guides", "advice", "blog", "help"]],
    ["delivery", "Delivery Information", "Free UK delivery in 3-5 working days", ["delivery", "shipping", "deliver", "ground floor", "lead time"]],
    ["returns", "Returns & Refunds", "Our returns policy", ["returns", "refund", "exchange", "cancel", "policy"]],
    ["contact", "Contact Us", "Message us on WhatsApp or email", ["contact", "whatsapp", "phone", "email", "call", "help", "number"]],
    ["about", "About Us", "About The Sofa Hub", ["about", "company", "who we are", "story"]],
    ["terms", "Terms & Conditions", "Terms of sale", ["terms", "conditions", "legal"]],
    ["privacy", "Privacy Policy", "How we use your data and cookies", ["privacy", "cookies", "data", "gdpr"]],
    ["favourites", "My Favourites", "Sofas you have saved", ["favourites", "favorites", "wishlist", "saved", "heart"]],
    ["cart", "My Basket", "Sofas in your basket", ["basket", "cart", "bag", "order", "checkout"]],
    ["account", "My Account", "Favourites, basket and recently viewed", ["account", "profile", "my account"]],
  ];
  for (const [slug, title, subtitle, keywords] of pages) {
    docs.push({ id: `page:${slug}`, type: "page", title, subtitle, href: `/${slug}`, keywords });
  }
  return docs;
}

/* ------------------------------------------------------------------ */
/* Matching                                                            */
/* ------------------------------------------------------------------ */

const SYNONYMS: Record<string, string[]> = {
  gray: ["grey"],
  couch: ["sofa"],
  couches: ["sofa"],
  sofas: ["sofa"],
  settee: ["sofa"],
  sectional: ["corner"],
  lshaped: ["corner"],
  favourites: ["favourites"],
  favorites: ["favourites"],
  favorite: ["favourites"],
  favourite: ["favourites"],
  wishlist: ["favourites"],
  cart: ["basket"],
  bag: ["basket"],
  chesterfields: ["chesterfield"],
  colors: ["colour"],
  color: ["colour"],
  colours: ["colour"],
  delivery: ["delivery"],
  shipping: ["delivery"],
};

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/u[\s-]*shape[d]?/g, " ushape ")
    .replace(/l[\s-]*shape[d]?/g, " corner ")
    .replace(/(\d)\s*\+\s*(\d)(\s*\+\s*(\d))?/g, (_m, a, b, _c, d) => ` ${a}plus${b}${d ? `plus${d}` : ""} `)
    .replace(/(\d)\s*(?:seater|seat|seats)\b/g, " $1seater ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokens(text: string): string[] {
  return normalise(text)
    .split(" ")
    .filter(Boolean)
    .map((t) => (SYNONYMS[t]?.[0] ?? t));
}

function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) d[i][0] = i;
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      // Transposition (e.g. "feild" vs "field") counts as one edit.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

function allowedEdits(len: number) {
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  return 2;
}

/** Score of one query token against one document token. 0 = no match. */
function tokenScore(q: string, t: string): number {
  if (q === t) return 1;
  if (t.startsWith(q) && q.length >= 2) return 0.9;
  if (q.startsWith(t) && t.length >= 4) return 0.75;
  const max = allowedEdits(q.length);
  if (max === 0) return 0;
  const d = editDistance(q, t, max);
  if (d <= max) return 0.8 - 0.15 * d;
  // Typo in a prefix, e.g. "chest" vs "chesterfield" is fine, but "chestirfeild" prefix.
  if (q.length >= 5 && t.length > q.length) {
    const dp = editDistance(q, t.slice(0, q.length), 1);
    if (dp <= 1) return 0.65;
  }
  return 0;
}

const STOP = new Set(["the", "a", "an", "and", "for", "with", "of", "in", "my", "me"]);

export type SearchHit = SearchDoc & { score: number };

export function searchDocs(docs: SearchDoc[], query: string, limit?: number): SearchHit[] {
  const qTokens = tokens(query).filter((t) => !STOP.has(t));
  if (qTokens.length === 0) return [];
  const qNorm = qTokens.join(" ");
  const hits: SearchHit[] = [];

  for (const doc of docs) {
    const titleTokens = tokens(doc.title);
    const allTokens = [...titleTokens, ...doc.keywords.flatMap((k) => tokens(k)), ...tokens(doc.subtitle ?? "")];
    let total = 0;
    let ok = true;
    for (const q of qTokens) {
      let best = 0;
      for (const t of titleTokens) best = Math.max(best, tokenScore(q, t) * 1.25);
      if (best < 1.2) for (const t of allTokens) best = Math.max(best, tokenScore(q, t));
      if (best === 0) {
        ok = false;
        break;
      }
      total += best;
    }
    if (!ok) continue;
    let score = total / qTokens.length;
    const titleNorm = titleTokens.join(" ");
    if (titleNorm === qNorm) score += 1;
    else if (titleNorm.startsWith(qNorm)) score += 0.4;
    else if (titleNorm.includes(qNorm)) score += 0.25;
    if (doc.type === "product") score += 0.08;
    if (doc.type === "collection") score += 0.05;
    hits.push({ ...doc, score });
  }

  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return typeof limit === "number" ? hits.slice(0, limit) : hits;
}

export const POPULAR_SEARCHES = [
  "Corner sofas",
  "Chesterfield",
  "U shape",
  "3+2 sets",
  "Grey sofas",
  "Verona",
  "Delivery",
];
