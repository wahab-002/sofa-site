// No imports here, so client components can use it without pulling in the catalogue.

/** Shown wherever a Corner has no real photo yet. Never replace this with a drawing. */
export const PHOTO_COMING_SOON = "Photo coming soon. Message us on WhatsApp for pictures.";

/** Real Corner photos for models whose other configurations have no photos yet. */
export const CORNER_PHOTOS: Record<string, { src: string; alt: string }> = {
  "ashton-sofa": { src: "/ashton-corner-sofa.jpg", alt: "Ashton corner sofa" },
};

/**
 * Real main photos for models that otherwise use drawings. Shown only for the exact configuration
 * pictured (never on other sizes), so customers see what is delivered.
 */
export const MAIN_PHOTOS: Record<string, { src: string; alt: string; configId: string; colour: string }> = {
  "ashton-sofa": {
    src: "/products/ashton/ashton-3plus2-grey.jpg",
    alt: "Ashton 3+2 sofa set in grey with matching footstool",
    configId: "3-2-set",
    colour: "grey",
  },
};

export function isCornerLabel(label?: string | null): boolean {
  return !!label && /corner|l-shape/i.test(label);
}
