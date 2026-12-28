export const SITE_URL = "https://www.thesofahub.co.uk";
export const SITE_NAME = "The Sofa Hub";

/**
 * Single source of truth for the business phone / WhatsApp number (E.164).
 * Every WhatsApp link and displayed number on the site is derived from this value.
 */
export const WHATSAPP_PHONE_E164 = "+447784347743";
/** Digits only, for wa.me links. */
export const WHATSAPP_NUMBER = WHATSAPP_PHONE_E164.replace(/\D/g, "");
/** International display form, grouped as +44 XXXX XXXXXX. */
export const WHATSAPP_DISPLAY = WHATSAPP_PHONE_E164.replace(/^\+44(\d{4})(\d{6})$/, "+44 $1 $2");

/** Legal company details — shown in the footer, Contact, Terms and Privacy pages. */
export const COMPANY = {
  registeredName: "THESOFAHUB LTD",
  companyNumber: "16619787",
  registeredIn: "England and Wales",
  registeredOffice: "201 Catrin House, Trawler Road, Maritime Quarter, Swansea, Wales, SA1 1XW",
  email: "thesofahub.co@gmail.com",
} as const;

/** Single source for the delivery timeframe used across the site. */
export const DELIVERY_TIMEFRAME = "3-5 working days";
export const DELIVERY_PROMISE = `Delivered in ${DELIVERY_TIMEFRAME}`;
/** Approved wording wherever delivery placement is described. */
export const DELIVERY_PLACEMENT = "Our drivers bring your sofa into your chosen ground-floor room.";

/** GA4 measurement ID (e.g. G-XXXXXXX). Analytics only load after cookie consent. */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";

/** Rewrite absolute own-host asset URLs to relative paths so local + prod both work. */
export function toLocalAssetUrl(url: string): string {
  if (!url || url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const own =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "thesofahub.co.uk" ||
      host === "www.thesofahub.co.uk" ||
      host === "sofa-site.vercel.app" ||
      host.endsWith(".vercel.app");
    if (own) return `${parsed.pathname}${parsed.search}`;
  } catch {
    /* keep original */
  }
  return url;
}

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function formatPrice(value: number) {
  return `£${value.toLocaleString("en-GB")}`;
}

export type DesignSlug =
  | "corner-sofas"
  | "chesterfield-sofas"
  | "u-shape-sofas"
  | "3-2-sofa-sets"
  | "3-2-1-full-sets"
  | "modular-sofas";

export const designCategories: {
  slug: DesignSlug;
  label: string;
  desc: string;
  illustration: { design: "sofa" | "chesterfield" | "corner" | "u-shape" | "modular"; pieces?: number[] };
  colour: string;
  /** Premium lifestyle photo for shop-by-design tiles */
  image: string;
}[] = [
  {
    slug: "corner-sofas",
    label: "Corner Sofas",
    desc: "L-shape & corner designs",
    illustration: { design: "corner" },
    colour: "#8B9A8A",
    image: "/shop/design/corner.webp",
  },
  {
    slug: "3-2-sofa-sets",
    label: "3+2 Sofa Sets",
    desc: "Matching sets, great value",
    illustration: { design: "sofa", pieces: [3, 2] },
    colour: "#2F4A6E",
    image: "/shop/design/3-2-set.webp",
  },
  {
    slug: "chesterfield-sofas",
    label: "Chesterfield Sofas",
    desc: "Classic tufted style",
    illustration: { design: "chesterfield" },
    colour: "#7A3E2E",
    image: "/shop/design/chesterfield.webp",
  },
  {
    slug: "u-shape-sofas",
    label: "U-Shape Sofas",
    desc: "Maximum family seating",
    illustration: { design: "u-shape" },
    colour: "#4A4A4A",
    image: "/shop/design/u-shape.webp",
  },
  {
    slug: "3-2-1-full-sets",
    label: "3+2+1 Full Sets",
    desc: "The complete room package",
    illustration: { design: "sofa", pieces: [3, 2, 1] },
    colour: "#C4A882",
    image: "/shop/design/full-set.webp",
  },
  {
    slug: "modular-sofas",
    label: "Modular Sofas",
    desc: "Build your perfect layout",
    illustration: { design: "modular" },
    colour: "#3F5A45",
    image: "/shop/design/modular.webp",
  },
];

export const sizeCategories = [
  { slug: "armchair", label: "Armchair", seats: 1, desc: "Perfect accent seat", linkLabel: "Armchairs" },
  { slug: "2-seater", label: "2 Seater", seats: 2, desc: "Compact spaces", linkLabel: "2 Seater Sofas" },
  { slug: "3-seater", label: "3 Seater", seats: 3, desc: "The everyday classic", linkLabel: "3 Seater Sofas" },
  { slug: "4-seater", label: "4 Seater", seats: 4, desc: "Room to stretch", linkLabel: "4 Seater Sofas" },
  { slug: "5-seater", label: "5 Seater", seats: 5, desc: "Busy family homes", linkLabel: "5 Seater Sofas" },
  { slug: "6-seater", label: "6 Seater", seats: 6, desc: "Space for everyone", linkLabel: "6 Seater Sofas" },
];

export const colourCategories = [
  { slug: "grey-sofas", label: "Grey", hex: "#B0ADA8", hexes: ["#3D3D3D", "#B0ADA8"] },
  { slug: "cream-sofas", label: "Cream", hex: "#F5F0E8", hexes: ["#F5F0E8", "#C9B99A"] },
  { slug: "navy-sofas", label: "Navy", hex: "#1E3A5F", hexes: ["#1E3A5F"] },
  { slug: "black-sofas", label: "Black", hex: "#1A1A1A", hexes: ["#1A1A1A"] },
  { slug: "brown-sofas", label: "Brown", hex: "#6B3A2A", hexes: ["#6B3A2A", "#3D1C02"] },
  { slug: "beige-sofas", label: "Beige", hex: "#C9B99A", hexes: ["#C9B99A", "#C4A882"] },
  { slug: "green-sofas", label: "Green", hex: "#4A5240", hexes: ["#4A5240"] },
  { slug: "burgundy-sofas", label: "Burgundy", hex: "#6B2D3C", hexes: ["#6B2D3C"] },
  { slug: "pink-sofas", label: "Pink", hex: "#C9A0A8", hexes: ["#C9A0A8"] },
  { slug: "orange-sofas", label: "Orange", hex: "#D4774A", hexes: ["#D4774A"] },
];

export const trustPoints = [
  { icon: "truck", title: "Free UK Delivery", desc: "On every single order" },
  { icon: "cash", title: "Cash on Delivery", desc: "Pay when it arrives" },
  { icon: "chat", title: "Order on WhatsApp", desc: "Talk to a real person" },
  { icon: "tag", title: "Honest Prices", desc: "No showroom mark-ups" },
] as const;
