export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  base_price: number;
  design_type: string;
  has_corner: boolean;
  has_swivel_chair: boolean;
  /** Controls homepage ordering (kept as-is). Not a "best seller" claim. */
  featured: boolean;
  /** Show the "Best seller" badge only when explicitly true. Defaults to false. */
  isBestSeller?: boolean;
  in_stock: boolean;
  created_at: string;
  /** Optional per-product material (confirmed with supplier). Hidden on product pages when empty. */
  materials?: string | null;
  /** Optional construction details. Each field is hidden when empty. */
  construction?: ProductConstruction | null;
  /** Optional model-level dimensions. Each field is hidden when empty. */
  dimensions?: ProductDimensions | null;
};

/** Free-text values including units, e.g. "210 cm". Leave empty ("") until confirmed. */
export type ProductDimensions = {
  /** Width, or overall length for corner / U-shape pieces (e.g. "240 × 240 cm"). */
  width?: string;
  depth?: string;
  height?: string;
  seatHeight?: string;
  seatDepth?: string;
  backRest?: string;
  armHeight?: string;
  /** Extra confirmed measurements, e.g. "Seat width 58 cm; back cushion 35 cm". */
  notes?: string;
  boxSize?: string;
};

export type ProductConstruction = {
  frame?: string;
  springs?: string;
  foam?: string;
  removableCovers?: string;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  label: string;
  seats: number | null;
  price_gbp: number;
  in_stock: boolean;
  sort_order: number;
  /** Optional per-combination dimensions. Hidden when empty. */
  dimensions?: ProductDimensions | null;
};

export type ProductFabric = {
  id: string;
  product_id: string;
  name: string;
  in_stock: boolean;
};

export type ProductColour = {
  id: string;
  product_id: string;
  name: string;
  hex_code: string;
  swatch_url?: string | null;
  close_up_url?: string | null;
  in_stock: boolean;
};

export type ProductImage = {
  id: string;
  product_id: string;
  colour_id: string | null;
  image_url: string;
  sort_order: number;
  is_primary: boolean;
  alt_text: string | null;
  /** Exact variant label this photo shows (e.g. "3+2 Set", "Corner"); null = general photo. */
  variant_label?: string | null;
  /** Back style this photo shows (e.g. "High Back"); null = any style. */
  style?: string | null;
  /** Colour name for colour_id, resolved from product_colours on the server. */
  colour_name?: string | null;
};

export type ProductExtra = {
  id: string;
  product_id: string;
  name: string;
  price_gbp: number;
  image_url: string | null;
  in_stock: boolean;
};

export type ProductWithDetails = Product & {
  variants: ProductVariant[];
  colours: ProductColour[];
  fabrics: ProductFabric[];
  images: ProductImage[];
  extras: ProductExtra[];
};

export type ProductSummary = Product & {
  colours: { name: string; hex_code: string; swatch_url: string | null }[];
  from_price: number;
  set_price: number | null;
  image: { url: string; alt: string | null } | null;
  /** Override product card link (e.g. Atalian size/config pages). */
  href?: string | null;
  /** Label shown above the card price when it is a specific configuration's price (e.g. "Corner"). Defaults to "From". */
  price_label?: string | null;
  /** In-stock seating variant prices keyed by label, straight from the database. */
  variant_prices?: Record<string, number>;
  /** True when the card shows a configuration with no real photo yet (shows the "Photo coming soon" note). */
  photo_coming_soon?: boolean;
};

export type Category = {
  id: string;
  slug: string;
  type: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
};
