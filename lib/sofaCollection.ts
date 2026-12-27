import type { ArmStyle, IllustrationSpec } from "@/components/SofaIllustration";
import { CORNER_PHOTOS, MAIN_PHOTOS, mainPhotoColourForSlug, mainPhotoFor } from "./cornerPhotos";

export type SofaConfigId =
  | "armchair"
  | "2-seater"
  | "3-seater"
  | "3-2-set"
  | "full-set"
  | "corner";

export type SofaConfig = {
  id: SofaConfigId;
  label: string;
  shortLabel: string;
  variantLabel: string;
  mode: "single" | "set";
  seats: number | null;
};

export const SOFA_CONFIGS: SofaConfig[] = [
  { id: "armchair", label: "1 Seater", shortLabel: "1 Seater", variantLabel: "Armchair", mode: "single", seats: 1 },
  { id: "2-seater", label: "2 Seater", shortLabel: "2 Seater", variantLabel: "2 Seater", mode: "single", seats: 2 },
  { id: "3-seater", label: "3 Seater", shortLabel: "3 Seater", variantLabel: "3 Seater", mode: "single", seats: 3 },
  { id: "3-2-set", label: "3+2 Set", shortLabel: "3+2 Seater", variantLabel: "3+2 Set", mode: "set", seats: 5 },
  { id: "full-set", label: "Full Set", shortLabel: "Full Set", variantLabel: "3+2+1 Full Set", mode: "set", seats: 6 },
  { id: "corner", label: "Corner", shortLabel: "Corner", variantLabel: "Corner", mode: "single", seats: 5 },
];

export function getSofaConfig(id: string): SofaConfig | null {
  return SOFA_CONFIGS.find((c) => c.id === id) ?? null;
}

export function sofaConfigArt(configId: SofaConfigId, arms: ArmStyle = "square"): IllustrationSpec {
  switch (configId) {
    case "armchair":
      return { design: "sofa", pieces: [1], arms };
    case "2-seater":
      return { design: "sofa", pieces: [2], arms };
    case "3-seater":
      return { design: "sofa", pieces: [3], arms };
    case "3-2-set":
      return { design: "sofa", pieces: [3, 2], arms };
    case "full-set":
      return { design: "sofa", pieces: [3, 2, 1], arms };
    case "corner":
      return { design: "corner", arms };
  }
}

export function sofaConfigForContext(
  ctx: { design?: string; size?: string },
  fallback: SofaConfigId,
): SofaConfigId {
  if (ctx.design === "corner-sofas") return "corner";
  if (ctx.design === "3-2-sofa-sets") return "3-2-set";
  if (ctx.design === "3-2-1-full-sets") return "full-set";
  if (ctx.size === "armchair") return "armchair";
  if (ctx.size === "2-seater") return "2-seater";
  if (ctx.size === "3-seater") return "3-seater";
  if (ctx.size === "5-seater") return "corner";
  if (ctx.size === "6-seater") return "full-set";
  return fallback;
}

/** Variant label a shop context refers to (corner page → "Corner", 3+2 page → "3+2 Set", …). */
export function variantLabelForContext(ctx: { design?: string; size?: string }): string | null {
  if (ctx.design === "corner-sofas") return "Corner";
  if (ctx.design === "3-2-sofa-sets") return "3+2 Set";
  if (ctx.design === "3-2-1-full-sets") return "3+2+1 Full Set";
  if (ctx.size === "armchair") return "Armchair";
  if (ctx.size === "2-seater") return "2 Seater";
  if (ctx.size === "3-seater") return "3 Seater";
  if (ctx.size === "5-seater") return "Corner";
  if (ctx.size === "6-seater") return "3+2+1 Full Set";
  return null;
}

/**
 * Listing context for products without a dedicated config page (generic /products/[slug]).
 * On a design/size page the card shows that configuration's price and links to the product page
 * with that size preselected, so the card price matches the product page.
 */
export function applyGenericListingContext<
  T extends {
    slug: string;
    id: string;
    tagline: string;
    from_price: number;
    set_price: number | null;
    href?: string | null;
    price_label?: string | null;
  },
>(
  product: T,
  ctx: { design?: string; size?: string; colour?: string },
  variants: { label: string; price_gbp: number; seats?: number | null }[] = [],
): T {
  const SIZE_SEATS: Record<string, number> = { armchair: 1, "2-seater": 2, "3-seater": 3, "4-seater": 4, "5-seater": 5, "6-seater": 6 };
  const wanted = variantLabelForContext(ctx);
  const seats = ctx.size ? SIZE_SEATS[ctx.size] : undefined;
  const match =
    (wanted ? variants.find((v) => v.label === wanted) : undefined) ??
    (seats ? variants.find((v) => v.seats === seats) : undefined);
  if (!match) return product;
  const label = match.label;
  const isSet = label === "3+2 Set" || label === "3+2+1 Full Set";
  return {
    ...product,
    id: `${product.id}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    tagline: `${label} · ${product.tagline}`,
    from_price: match.price_gbp,
    set_price: isSet ? product.set_price : null,
    price_label: label,
    href: `/products/${product.slug}?size=${encodeURIComponent(label)}`,
  };
}

/** After a model-specific listing context ran, label the card price with the configuration it shows. */
export function withPriceLabel<T extends { tagline: string; from_price: number; price_label?: string | null }>(
  before: { tagline: string; from_price: number },
  after: T,
  ctx: { design?: string; size?: string },
): T {
  // Label the price when it is a specific configuration's price: always on design/size pages,
  // and on other pages only when the price was switched away from the cheapest "From" price.
  const specific = Boolean(ctx.design || ctx.size) || after.from_price !== before.from_price;
  if (!specific || after.price_label) return after;
  if (after.tagline === before.tagline) return after;
  const prefix = after.tagline.split(" · ")[0];
  return prefix && prefix !== after.tagline ? { ...after, price_label: prefix } : after;
}

function toImage(p: { src: string; alt: string } | null) {
  return p ? { url: p.src, alt: p.alt } : null;
}

export function applySofaListingContext<
  T extends {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    from_price: number;
    set_price: number | null;
    image: { url: string; alt: string | null } | null;
    href?: string | null;
    photo_coming_soon?: boolean;
  },
>(
  product: T,
  slug: string,
  hrefFor: (configId?: SofaConfigId) => string,
  defaultConfig: SofaConfigId,
  ctx: { design?: string; size?: string; colour?: string },
  variants: { label: string; price_gbp: number }[] = [],
): T {
  if (product.slug !== slug) return product;

  const main = MAIN_PHOTOS[slug];
  const cheapest =
    variants.length > 0 ? Math.min(...variants.map((v) => v.price_gbp)) : product.from_price;

  if (!ctx.design && !ctx.size && !ctx.colour) {
    return {
      ...product,
      href: hrefFor(defaultConfig),
      from_price: cheapest,
      image: main && main.configId === defaultConfig ? toImage(mainPhotoFor(main)) : null,
    };
  }

  const configId = sofaConfigForContext(ctx, defaultConfig);
  const config = getSofaConfig(configId)!;
  const match = variants.find((v) => v.label === config.variantLabel);
  const price = match?.price_gbp ?? product.from_price;

  return {
    ...product,
    id: `${product.id}-${configId}`,
    tagline: `${config.label} · ${product.tagline}`,
    from_price: ctx.design || ctx.size ? price : cheapest,
    set_price: configId === "3-2-set" || configId === "full-set" ? product.set_price : null,
    href: hrefFor(configId),
    // Corner cards use a real photo when there is one, otherwise the "Photo coming soon" note (never a drawing).
    image:
      configId === "corner" && CORNER_PHOTOS[slug]
        ? { url: CORNER_PHOTOS[slug].src, alt: CORNER_PHOTOS[slug].alt }
        : main && configId === main.configId
          ? toImage(ctx.colour ? mainPhotoFor(main, mainPhotoColourForSlug(main, ctx.colour) ?? "") : mainPhotoFor(main))
          : null,
    photo_coming_soon: configId === "corner" && !CORNER_PHOTOS[slug],
  };
}
