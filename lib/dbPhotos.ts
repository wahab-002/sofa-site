// Live photos from Supabase `product_images` (files usually in the public `product-photos` Storage bucket).
// No imports, so client components can use it. Every configurator and listing card asks this first and
// falls back to the photos bundled in /public/products, then to the drawing or "Photo coming soon".

/** The columns of a `product_images` row this resolver reads. */
export type DbPhotoRow = {
  image_url: string;
  alt_text?: string | null;
  is_primary?: boolean | null;
  sort_order?: number | null;
  colour_id?: string | null;
  /** Colour name for colour_id, resolved on the server. */
  colour_name?: string | null;
  /** Exact product_variants.label (e.g. "3+2 Set", "Corner"); null = general photo for any configuration. */
  variant_label?: string | null;
  /** Back style (e.g. "High Back"); null = any style. */
  style?: string | null;
};

export type DbPhoto = {
  src: string;
  alt: string;
  variantLabel: string | null;
  style: string | null;
  colour: string | null;
  isPrimary: boolean;
};

export type DbPhotoQuery = {
  /** Variant label of the configuration on screen (e.g. "3+2 Set"). */
  variantLabel?: string | null;
  /** Back style name or id (e.g. "High Back" or "high-back"). */
  style?: string | null;
  /** Colour name on screen. */
  colour?: string | null;
  /** Several acceptable colour names (e.g. a /shop/colour page: Grey, Dark Grey, Light Grey). */
  colours?: string[] | null;
};

/** Lower-case letters and digits only, so "Beige & Brown" = "beige-brown" and "High Back" = "high-back". */
export function normPhotoKey(value?: string | null): string {
  return (value ?? "").toLowerCase().replace(/[^a-z0-9+]/g, "");
}

function rowColour(row: DbPhotoRow): string | null | undefined {
  // undefined = row is tied to a colour we could not resolve (never matches a colour); null = any colour.
  if (!row.colour_id) return null;
  return row.colour_name ?? undefined;
}

function toPhoto(row: DbPhotoRow, fallbackAlt: string): DbPhoto {
  return {
    src: row.image_url,
    alt: row.alt_text || fallbackAlt,
    variantLabel: row.variant_label ?? null,
    style: row.style ?? null,
    colour: rowColour(row) ?? null,
    isPrimary: !!row.is_primary,
  };
}

function wantedColours(q: DbPhotoQuery): string[] | null {
  const list = [...(q.colours ?? []), ...(q.colour ? [q.colour] : [])].map(normPhotoKey).filter(Boolean);
  return list.length ? list : null;
}

function rank(rows: DbPhotoRow[], q: DbPhotoQuery, keep: (r: DbPhotoRow) => boolean, fallbackAlt: string): DbPhoto[] {
  const colours = wantedColours(q);
  const style = normPhotoKey(q.style);
  return rows
    .map((row, i) => ({ row, i }))
    .filter(({ row }) => !!row.image_url && keep(row))
    .filter(({ row }) => {
      const s = normPhotoKey(row.style);
      if (s && style && s !== style) return false;
      const c = rowColour(row);
      if (c === null) return true;
      if (c === undefined) return false;
      return !colours || colours.includes(normPhotoKey(c));
    })
    .map(({ row, i }) => {
      const colourMatch = !!colours && rowColour(row) !== null;
      const styleMatch = !!style && normPhotoKey(row.style) === style;
      const score = (colourMatch ? 4 : 0) + (styleMatch ? 2 : 0) + (row.is_primary ? 1 : 0);
      return { row, i, score };
    })
    .sort((a, b) => b.score - a.score || (a.row.sort_order ?? 0) - (b.row.sort_order ?? 0) || a.i - b.i)
    .map(({ row }) => toPhoto(row, fallbackAlt));
}

/**
 * Photos of one exact configuration, best first: exact (variant, style, colour), then (variant, colour),
 * then (variant, style), then (variant) rows that apply to every colour. Rows for another configuration,
 * style or colour are never returned, so a Corner view only ever gets rows labelled Corner.
 */
export function dbPhotosFor(rows: DbPhotoRow[] | null | undefined, q: DbPhotoQuery, fallbackAlt = ""): DbPhoto[] {
  const label = normPhotoKey(q.variantLabel);
  if (!rows?.length || !label) return [];
  return rank(rows, q, (r) => normPhotoKey(r.variant_label) === label, fallbackAlt);
}

export function dbPhotoFor(rows: DbPhotoRow[] | null | undefined, q: DbPhotoQuery, fallbackAlt = ""): DbPhoto | null {
  return dbPhotosFor(rows, q, fallbackAlt)[0] ?? null;
}

/** General photos (no variant_label) for a colour: colour match first, then primary, then sort order. */
export function dbGeneralPhotos(
  rows: DbPhotoRow[] | null | undefined,
  q: Pick<DbPhotoQuery, "colour" | "colours" | "style"> = {},
  fallbackAlt = "",
): DbPhoto[] {
  if (!rows?.length) return [];
  return rank(rows, q, (r) => !normPhotoKey(r.variant_label), fallbackAlt);
}

/** A per-colour photo only when the row is tied to exactly that colour (used for colour swatches). */
export function dbColourPhotoFor(rows: DbPhotoRow[] | null | undefined, q: DbPhotoQuery): DbPhoto | null {
  const want = normPhotoKey(q.colour);
  if (!want) return null;
  return dbPhotosFor(rows, q).find((p) => normPhotoKey(p.colour) === want) ?? null;
}

/** Product-level photo for metadata / generic cards: primary row, else a general row. */
export function dbPrimaryPhoto(rows: DbPhotoRow[] | null | undefined, fallbackAlt = ""): DbPhoto | null {
  if (!rows?.length) return null;
  const primary = rows.find((r) => r.is_primary && r.image_url);
  if (primary) return toPhoto(primary, fallbackAlt);
  return dbGeneralPhotos(rows, {}, fallbackAlt)[0] ?? null;
}

/** As a gallery photo (MediaPhoto shape); sizes carries the exact label asked for, so Corner checks pass. */
export function dbToMediaPhoto(p: DbPhoto, variantLabel?: string | null) {
  return {
    src: p.src,
    alt: p.alt,
    sizes: p.variantLabel ? [variantLabel ?? p.variantLabel] : undefined,
    colour: p.colour ?? undefined,
  };
}
