// No imports here, so client components can use it without pulling in the catalogue.

/** Shown wherever a Corner has no real photo yet. Never replace this with a drawing. */
export const PHOTO_COMING_SOON = "Photo coming soon. Message us on WhatsApp for pictures.";

/** Real Corner photos for models whose other configurations have no photos yet. */
export const CORNER_PHOTOS: Record<string, { src: string; alt: string }> = {
  "ashton-sofa": { src: "/ashton-corner-sofa.jpg", alt: "Ashton corner sofa" },
};

export function isCornerLabel(label?: string | null): boolean {
  return !!label && /corner|l-shape/i.test(label);
}
