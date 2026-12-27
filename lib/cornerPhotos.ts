// No imports here, so client components can use it without pulling in the catalogue.

/** Shown wherever a Corner has no real photo yet. Never replace this with a drawing. */
export const PHOTO_COMING_SOON = "Photo coming soon. Message us on WhatsApp for pictures.";

/** Real Corner photos for models whose other configurations have no photos yet. */
export const CORNER_PHOTOS: Record<string, { src: string; alt: string }> = {
  "ashton-sofa": { src: "/ashton-corner-sofa.jpg", alt: "Ashton corner sofa" },
};

/**
 * Real photos of one exact configuration, one per colour, for models that otherwise use drawings.
 * Shown only for that configuration (never on other sizes), so customers see what is delivered.
 */
export type MainPhotoSet = {
  configId: string;
  /** Colour shown when no colour is chosen (cards on /shop/all, the homepage, etc.). */
  defaultColour: string;
  /** Alt text; "{colour}" is replaced with the colour name. */
  alt: string;
  /** Colour name -> photo path. */
  photos: Record<string, string>;
};

export const MAIN_PHOTOS: Record<string, MainPhotoSet> = {
  "ashton-sofa": {
    configId: "3-2-set",
    defaultColour: "Grey",
    alt: "Ashton 3+2 sofa set in {colour} with matching footstool",
    photos: {
      Grey: "/products/ashton/ashton-3plus2-grey.jpg",
      Navy: "/products/ashton/ashton-3plus2-navy.jpg",
      Beige: "/products/ashton/ashton-3plus2-beige.jpg",
      Cream: "/products/ashton/ashton-3plus2-cream.jpg",
      Black: "/products/ashton/ashton-3plus2-black.jpg",
      Brown: "/products/ashton/ashton-3plus2-brown.jpg",
      Olive: "/products/ashton/ashton-3plus2-olive.jpg",
      Chocolate: "/products/ashton/ashton-3plus2-chocolate.jpg",
      Orange: "/products/ashton/ashton-3plus2-orange.jpg",
    },
  },
};

/** The photo for a colour name, or null when that colour has no photo. */
export function mainPhotoFor(set: MainPhotoSet | undefined, colourName?: string | null) {
  if (!set) return null;
  const name = colourName ?? set.defaultColour;
  const src = set.photos[name];
  return src ? { src, alt: set.alt.replace("{colour}", name.toLowerCase()) } : null;
}

/** Matches a /shop/colour slug such as "grey-sofas" to a photo colour name. */
export function mainPhotoColourForSlug(set: MainPhotoSet, slug: string): string | null {
  const s = slug.toLowerCase().replace(/-sofas?$/, "");
  return Object.keys(set.photos).find((n) => n.toLowerCase().replace(/\s+/g, "-") === s) ?? null;
}

export function isCornerLabel(label?: string | null): boolean {
  return !!label && /corner|l-shape/i.test(label);
}
