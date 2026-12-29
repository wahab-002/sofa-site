import { dbPhotoFor, type DbPhotoRow } from "./dbPhotos";
import { VERONA_FOOTSTOOL_LABEL, VERONA_SWIVEL_LABEL, veronaFootstoolPhoto, veronaSwivelPhoto } from "./verona";

const VERONA_FILES: Record<string, string> = { Grey: "grey", Black: "black", Beige: "beige" };

/**
 * Photo of an optional extra in the colour currently selected, or null when no real photo exists.
 * Order: live product_images row labelled with the extra's name for this colour,
 * then a bundled photo of that extra in this colour, then the extra's own image_url.
 */
export function extraPhotoSrc(
  images: DbPhotoRow[] | null | undefined,
  opts: { slug: string; extraName: string; colourName?: string | null; imageUrl?: string | null },
): string | null {
  const live = dbPhotoFor(images, { variantLabel: opts.extraName, colour: opts.colourName ?? undefined });
  if (live?.src) return live.src;

  const colour = opts.colourName ?? "";
  if (opts.slug === "oakland-sofa" && opts.extraName === "Matching Footstool") {
    if (colour === "Tan") return "/products/oakland/room-footstool-tan.webp";
    if (colour === "Black") return "/products/oakland/room-footstool-black.webp";
  }
  if (opts.slug === "verona-sofa") {
    const file = VERONA_FILES[colour];
    if (file && opts.extraName === VERONA_FOOTSTOOL_LABEL) return veronaFootstoolPhoto(file);
    if (file && opts.extraName === VERONA_SWIVEL_LABEL) return veronaSwivelPhoto(file);
  }
  return opts.imageUrl || null;
}
