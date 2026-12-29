import type { ProductSummary } from "./types";

export type CollectionHeroImage = {
  src: string;
  alt: string;
  /** CSS object-position on desktop/tablet, where the photo fills the right ~60% of the card (object-cover). */
  position: string;
  /** CSS object-position on mobile, where the photo sits on top of the card at full width. */
  positionMobile: string;
  /** Aspect ratio of the photo area on mobile (chosen so the whole sofa stays in frame). */
  mobileAspect: string;
};

type HeroDef = Omit<CollectionHeroImage, "positionMobile" | "mobileAspect"> &
  Partial<Pick<CollectionHeroImage, "positionMobile" | "mobileAspect">>;

const LANDSCAPE_4_3 = "4 / 3";

/**
 * Per-photo framing. Every photo here shows the whole sofa (both arms, legs, back) and is framed with
 * object-cover so the sofa stays whole and large in the photo area at 1440, 1024 and 390 wide.
 */
const FRAMING: Record<string, { position: string; positionMobile?: string; mobileAspect?: string }> = {
  "/products/oakland/room-corner-tan-3.webp": { position: "50% 55%" },
  "/products/atalian/3-seater/grey.webp": { position: "45% 68%" },
  "/products/atalian/corner/grey.webp": { position: "50% 62%" },
  "/products/atalian/3-2-set/cream.webp": { position: "50% 62%" },
  "/products/atalian/full-set/cream.webp": { position: "50% 64%" },
  "/products/atalian/full-set/green.webp": { position: "50% 64%" },
  "/products/atalian/full-set/burgundy.webp": { position: "50% 64%" },
  "/products/atalian/full-set/pink.webp": { position: "50% 64%" },
  "/shop/design/corner.webp": { position: "40% 62%" },
  // Portrait room shots: the sofa sits in a horizontal band, so the crop keeps that band.
  "/products/bishop/photo-05.webp": { position: "50% 56%", mobileAspect: "3 / 2" },
  "/products/borrius/photo-01.webp": { position: "50% 58%", mobileAspect: "3 / 2" },
  "/products/oakland/room-armchair-tan.webp": { position: "50% 55%" },
  "/products/verona/scatter-back/2-seater/grey.webp": { position: "50% 55%", mobileAspect: "14 / 9" },
  "/products/atalian/3-seater/cream.webp": { position: "45% 66%" },
  "/products/verona/scatter-back/corner/grey.webp": { position: "50% 50%", mobileAspect: "5 / 3" },
  "/products/verona/scatter-back/full-set/black.webp": { position: "50% 58%", mobileAspect: "16 / 9" },
};

/**
 * Fixed hero photo per collection page, picked from the real catalogue so the whole sofa is in frame.
 * Style photos /shop/design/chesterfield.webp, 3-2-set.webp, full-set.webp, u-shape.webp and modular.webp
 * are cut off at their own edges, so those pages use catalogue photos of the same style instead.
 */
const PAGE_HERO: Record<string, HeroDef> = {
  "/shop/all": { src: "/products/oakland/room-corner-tan-3.webp", alt: "Oakland tan corner sofa in a living room", position: "50% 55%" },

  "/shop/chesterfield-sofas": { src: "/products/atalian/3-seater/grey.webp", alt: "Atalian Chesterfield 3 seater sofa in grey", position: "45% 68%" },
  "/shop/corner-sofas": { src: "/products/atalian/corner/grey.webp", alt: "Atalian Chesterfield corner sofa in grey", position: "50% 62%" },
  "/shop/u-shape-sofas": { src: "/products/bishop/photo-05.webp", alt: "Bishop U-shape sofa in green", position: "50% 56%" },
  "/shop/3-2-sofa-sets": { src: "/products/atalian/3-2-set/cream.webp", alt: "Atalian Chesterfield 3+2 sofa set in cream", position: "50% 62%" },
  "/shop/3-2-1-full-sets": { src: "/products/atalian/full-set/cream.webp", alt: "Atalian Chesterfield 3+2+1 full set in cream", position: "50% 64%" },
  "/shop/modular-sofas": { src: "/products/borrius/photo-01.webp", alt: "Sloane Borrius modular corner sofa in grey", position: "50% 58%" },

  "/shop/size/armchair": { src: "/products/oakland/room-armchair-tan.webp", alt: "Oakland tan armchair in a living room", position: "50% 55%" },
  "/shop/size/2-seater": { src: "/products/verona/scatter-back/2-seater/grey.webp", alt: "Verona 2 seater sofa in grey", position: "50% 55%" },
  "/shop/size/3-seater": { src: "/products/atalian/3-seater/cream.webp", alt: "Atalian Chesterfield 3 seater sofa in cream", position: "45% 66%" },
  "/shop/size/4-seater": { src: "/products/atalian/corner/grey.webp", alt: "Atalian Chesterfield corner sofa in grey", position: "50% 62%" },
  "/shop/size/5-seater": { src: "/products/verona/scatter-back/corner/grey.webp", alt: "Verona corner sofa in grey", position: "50% 50%" },
  "/shop/size/6-seater": { src: "/products/verona/scatter-back/full-set/black.webp", alt: "Verona full sofa set in black", position: "50% 58%" },

  "/shop/colour/grey-sofas": { src: "/products/ashton/ashton-3plus2-grey.jpg", alt: "Ashton 3+2 sofa set in grey", position: "50% 58%" },
  "/shop/colour/cream-sofas": { src: "/products/ashton/ashton-3plus2-cream.jpg", alt: "Ashton 3+2 sofa set in cream", position: "50% 58%" },
  "/shop/colour/navy-sofas": { src: "/products/ashton/ashton-3plus2-navy.jpg", alt: "Ashton 3+2 sofa set in navy", position: "50% 58%" },
  "/shop/colour/black-sofas": { src: "/products/ashton/ashton-3plus2-black.jpg", alt: "Ashton 3+2 sofa set in black", position: "50% 58%" },
  "/shop/colour/brown-sofas": { src: "/products/ashton/ashton-3plus2-brown.jpg", alt: "Ashton 3+2 sofa set in brown", position: "50% 58%" },
  "/shop/colour/beige-sofas": { src: "/products/ashton/ashton-3plus2-beige.jpg", alt: "Ashton 3+2 sofa set in beige", position: "50% 58%" },
  "/shop/colour/green-sofas": { src: "/products/atalian/full-set/green.webp", alt: "Atalian Chesterfield full set in green", position: "50% 64%" },
  "/shop/colour/burgundy-sofas": { src: "/products/atalian/full-set/burgundy.webp", alt: "Atalian Chesterfield full set in burgundy", position: "50% 64%" },
  "/shop/colour/pink-sofas": { src: "/products/atalian/full-set/pink.webp", alt: "Atalian Chesterfield full set in pink", position: "50% 64%" },
  "/shop/colour/orange-sofas": { src: "/products/ashton/ashton-3plus2-orange.jpg", alt: "Ashton 3+2 sofa set in orange", position: "50% 58%" },
};

const ASHTON_FRAMING = { position: "50% 58%" };
for (const c of ["grey", "cream", "navy", "black", "brown", "beige", "olive", "orange"]) {
  FRAMING[`/products/ashton/ashton-3plus2-${c}.jpg`] = ASHTON_FRAMING;
}

/** Used when a collection has no fixed hero and no usable product photo. */
const FALLBACK_HERO: HeroDef = {
  src: "/shop/design/corner.webp",
  alt: "Corner sofa in a bright living room",
  position: "40% 62%",
};

function withFraming(def: HeroDef): CollectionHeroImage {
  const f = FRAMING[def.src];
  return {
    src: def.src,
    alt: def.alt,
    position: def.position ?? f?.position ?? "50% 50%",
    positionMobile: def.positionMobile ?? f?.positionMobile ?? "50% 50%",
    mobileAspect: def.mobileAspect ?? f?.mobileAspect ?? LANDSCAPE_4_3,
  };
}

function isPortraitRoomShot(url: string): boolean {
  return /\/products\/(olympia|bishop|borrius|falcon)\/photo-\d+/i.test(url);
}

function usable(p: ProductSummary): boolean {
  const url = p.image?.url;
  if (!url || p.photo_coming_soon) return false;
  return !/swatch|fabric-|detail-|extras\//i.test(url);
}

/**
 * Hero photo for a /shop collection page. Known collection pages use a fixed catalogue photo chosen so the
 * whole sofa is visible; any other page falls back to a landscape product photo from that collection.
 */
export function collectionHeroImage(activeHref: string, products: ProductSummary[]): CollectionHeroImage {
  const fixed = PAGE_HERO[activeHref];
  if (fixed) return withFraming(fixed);

  const candidates = products.filter(usable);
  const landscape = candidates.find((p) => !isPortraitRoomShot(p.image!.url)) ?? candidates[0];
  if (landscape) {
    return withFraming({ src: landscape.image!.url, alt: landscape.image!.alt || landscape.name, position: "50% 55%" });
  }
  return withFraming(FALLBACK_HERO);
}
