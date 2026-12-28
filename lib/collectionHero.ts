import type { ProductSummary } from "./types";
import { designCategories } from "./site";

export type CollectionHeroImage = {
  src: string;
  alt: string;
  /** CSS object-position for the sharp photo (it is fitted whole, so this only matters if it ever overflows). */
  position?: string;
};

/** Used when a collection has no usable product photo (e.g. an empty size page). */
const FALLBACK_HERO: CollectionHeroImage = {
  src: "/shop/design/corner.webp",
  alt: "Corner sofa in a bright living room",
};

/** /shop/colour slug → words that appear in the photo path or alt text of a sofa in that colour. */
const COLOUR_WORDS: Record<string, string[]> = {
  "grey-sofas": ["grey", "gray", "silver"],
  "cream-sofas": ["cream"],
  "navy-sofas": ["navy", "blue"],
  "black-sofas": ["black"],
  "brown-sofas": ["brown", "tan", "caramel", "chocolate"],
  "beige-sofas": ["beige"],
  "green-sofas": ["green", "olive"],
  "burgundy-sofas": ["burgundy"],
  "pink-sofas": ["pink"],
  "orange-sofas": ["orange"],
};

/** /shop/size slug → words that appear in the photo path or alt text of that size. */
const SIZE_WORDS: Record<string, string[]> = {
  armchair: ["armchair", "1 seater", "1-seater"],
  "2-seater": ["2 seater", "2-seater", "2seater"],
  "3-seater": ["3 seater", "3-seater", "3seater"],
  "4-seater": ["4 seater", "4-seater", "4seater"],
  "5-seater": ["corner", "5 seater", "5-seater"],
  "6-seater": ["full set", "full-set", "3+2+1", "3-2-1", "u-shape", "u shape"],
};

/** Landscape room shots that make a strong banner for the All Sofas page, in order of preference. */
const ALL_SOFAS_PREFERRED = ["/products/oakland/room-corner", "/products/malibu/room-corner", "/products/malibu/room-32"];

/**
 * Tall portrait room shots (Olympia, Bishop, Sloane Borrius, Falcon "photo-0N"). Shown whole they become a
 * narrow strip in the banner, so a landscape photo of another sofa in the same collection is preferred.
 */
function isPortraitRoomShot(url: string): boolean {
  return /\/products\/(olympia|bishop|borrius|falcon)\/photo-\d+/i.test(url);
}

function haystack(p: ProductSummary): string {
  return `${p.image?.url ?? ""} ${p.image?.alt ?? ""}`.toLowerCase();
}

function usable(p: ProductSummary): boolean {
  const url = p.image?.url;
  if (!url || p.photo_coming_soon) return false;
  // Skip close-ups and fabric swatches.
  return !/swatch|fabric-|detail-|extras\//i.test(url);
}

function fromProduct(p: ProductSummary): CollectionHeroImage {
  return { src: p.image!.url, alt: p.image!.alt || p.name };
}

/** Landscape candidates first (stable order), portrait room shots last. */
function preferLandscape(list: ProductSummary[]): ProductSummary[] {
  return [...list.filter((p) => !isPortraitRoomShot(p.image!.url)), ...list.filter((p) => isPortraitRoomShot(p.image!.url))];
}

/**
 * Hero photo for a /shop collection page.
 * - Style pages (/shop/chesterfield-sofas etc.) use the curated style photo already shown on the site.
 * - Colour and size pages use the first listed sofa whose card photo is of that colour / size
 *   (card photos already follow the live Supabase product_images), preferring landscape photos,
 *   else the first usable card photo.
 * - All Sofas uses a preferred landscape room shot when one is listed, else the first usable card photo.
 * - Falls back to a curated corner photo when nothing else is available.
 */
export function collectionHeroImage(activeHref: string, products: ProductSummary[]): CollectionHeroImage {
  const design = designCategories.find((d) => `/shop/${d.slug}` === activeHref);
  if (design?.image) return { src: design.image, alt: design.label };

  const candidates = preferLandscape(products.filter(usable));

  const colour = activeHref.match(/^\/shop\/colour\/([^/]+)$/)?.[1];
  const size = activeHref.match(/^\/shop\/size\/([^/]+)$/)?.[1];
  const words = colour ? COLOUR_WORDS[colour] : size ? SIZE_WORDS[size] : undefined;

  if (words) {
    for (const word of words) {
      const hit = candidates.find((p) => haystack(p).includes(word));
      if (hit) return fromProduct(hit);
    }
  }

  if (activeHref === "/shop/all") {
    for (const key of ALL_SOFAS_PREFERRED) {
      const hit = candidates.find((p) => p.image!.url.includes(key));
      if (hit) return fromProduct(hit);
    }
  }

  if (candidates[0]) return fromProduct(candidates[0]);
  return FALLBACK_HERO;
}
