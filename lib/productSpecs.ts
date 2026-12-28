import type { Product, ProductConstruction, ProductDimensions, ProductVariant } from "./types";

/**
 * Per-product data that is NOT stored in Supabase yet.
 *
 * - isBestSeller: the "Best seller" badge only shows when this is true (default false).
 * - materials / construction / dimensions: leave as "" until confirmed with the supplier.
 *   Empty values are hidden on product pages. Never fill these with guesses.
 * - combinationDimensions: keyed by the exact variant label (e.g. "3+2 Set").
 *   Filled with the supplier-confirmed measurements supplied by the owner (all in cm).
 *   Sizes or models without confirmed figures stay "" and are hidden; the page then
 *   invites customers to ask for exact measurements on WhatsApp.
 * - copy: approved tagline/description that replaces the stored text (removes unverified
 *   material/construction claims). Remove an entry once Supabase holds the same text.
 */
export type ProductSpecs = {
  isBestSeller: boolean;
  materials: string;
  construction: Required<ProductConstruction>;
  dimensions: ProductDimensions;
  combinationDimensions: Record<string, ProductDimensions>;
  copy?: { tagline?: string; description?: string };
};

const emptyConstruction = (): Required<ProductConstruction> => ({ frame: "", springs: "", foam: "", removableCovers: "" });
const emptyDimensions = (): ProductDimensions => ({ width: "", depth: "", height: "", seatHeight: "", boxSize: "" });

export const PRODUCT_SPECS: Record<string, ProductSpecs> = {
  "ashton-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "135 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm", backRest: "50 cm" },
      "2 Seater": { width: "170 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm", backRest: "50 cm" },
      "3 Seater": { width: "190 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm", backRest: "50 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "240 × 240 cm", depth: "93 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm", backRest: "50 cm" },
    },
    copy: {
      "description": "The Ashton Sofa is designed for real British living rooms, with generous proportions. Available as armchair, 2 seater, 3 seater, 3+2 set, full set and corner."
    },
  },
  "atalian-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "126 cm", depth: "98 cm", height: "75 cm", seatHeight: "50 cm", seatDepth: "65 cm", notes: "Seat width 58 cm; back cushion 35 cm" },
      "2 Seater": { width: "185 cm", depth: "98 cm", height: "75 cm", seatHeight: "50 cm", seatDepth: "65 cm", notes: "Seat width 116 cm; back cushion 35 cm" },
      "3 Seater": { width: "202 cm", depth: "98 cm", height: "75 cm", seatHeight: "50 cm", seatDepth: "65 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "240 × 240 cm", depth: "85 cm", height: "95 cm" },
    },
  },
  "bishop-u-shape": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Standard U-Shape": { width: "330 cm", depth: "200 cm", height: "72 cm", notes: "Middle section 124 cm; footstool 88 × 95 cm" },
      "Large U-Shape": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
    },
  },
  "dino-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "100 cm", depth: "85 cm", height: "95 cm" },
      "2 Seater": { width: "160 cm", depth: "85 cm", height: "95 cm" },
      "3 Seater": { width: "195 cm", depth: "85 cm", height: "95 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
    },
    copy: {
      "tagline": "Everyday comfort.",
      "description": "The Dino brings a contemporary silhouette. Available as armchair, 2 seater, 3 seater, 3+2 set, full set and corner in Beige & Brown or Grey & Black."
    },
  },
  "falcon-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "2 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
    },
    copy: {
      "tagline": "Sharp lines. Deep comfort.",
      "description": "The Falcon Sofa is for those who want a contemporary, clean-lined look. Available as a 3+2 set or corner sofa."
    },
  },
  "harrison-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "2 Seater": { width: "170 cm", depth: "90 cm", height: "85 cm" },
      "3 Seater": { width: "195 cm", depth: "90 cm", height: "85 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "240 × 240 cm", depth: "90 cm", height: "85 cm" },
    },
    copy: {
      "description": "The Harrison Sofa offers a timeless British design at a price that makes sense. Available as armchair, 2 seater, 3 seater, 3+2 set, full set and corner."
    },
  },
  "lily-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "100 cm", depth: "90 cm", height: "85 cm" },
      "2 Seater": { width: "160 cm", depth: "90 cm", height: "85 cm" },
      "3 Seater": { width: "200 cm", depth: "90 cm", height: "85 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "240 × 240 cm", depth: "90 cm", height: "85 cm", seatHeight: "45 cm", armHeight: "65 cm" },
    },
  },
  "malibu-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "2 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
    },
  },
  "oakland-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "2 Seater": { width: "160 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", backRest: "60 cm" },
      "3 Seater": { width: "210 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", backRest: "60 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "230 × 230 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", backRest: "60 cm" },
    },
    copy: {
      "tagline": "Classic scroll-arm style. Effortlessly cool.",
      "description": "The Oakland brings a traditional scroll-arm silhouette. Available as 2 seater, 3 seater, 3+2 set, full set and corner."
    },
  },
  "olympia-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "2 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
    },
  },
  "sloane-borrius-modular": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "3 Seat Module": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "4 Seat Module": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "5 Seat Module": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "6 Seat Module": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "2 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3 Seater": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
    },
    copy: {
      "description": "The Sloane Borrius is a fully modular sofa system. Build the exact configuration you need, add sections, change the layout, and grow it over time."
    },
  },
  "verona-sofa": {
    isBestSeller: false,
    materials: "",
    construction: emptyConstruction(),
    dimensions: emptyDimensions(),
    combinationDimensions: {
      "Armchair": { width: "113 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm" },
      "2 Seater": { width: "169 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm" },
      "3 Seater": { width: "194 cm", depth: "90 cm", height: "90 cm", seatHeight: "45 cm", seatDepth: "60 cm" },
      "3+2 Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "3+2+1 Full Set": { width: "", depth: "", height: "", seatHeight: "", boxSize: "" },
      "Corner": { width: "240 × 240 cm", depth: "85 cm", height: "95 cm" },
    },
  },
};

function clean<T extends Record<string, string | undefined>>(obj: T | null | undefined): Partial<T> | null {
  if (!obj) return null;
  const entries = Object.entries(obj).filter(([, v]) => typeof v === "string" && v.trim() !== "");
  return entries.length ? (Object.fromEntries(entries) as Partial<T>) : null;
}

export function getProductSpecs(slug: string): ProductSpecs | null {
  return PRODUCT_SPECS[slug] ?? null;
}

/** True when at least one dimension value is filled in. */
export function hasDimensions(d: ProductDimensions | null | undefined): boolean {
  return Boolean(clean(d ?? null));
}

/** Merge code-held specs (best seller flag, optional fields, approved copy) onto a product row. */
export function withProductSpecs<T extends Product>(product: T): T {
  const specs = getProductSpecs(product.slug);
  return {
    ...product,
    tagline: specs?.copy?.tagline ?? product.tagline,
    description: specs?.copy?.description ?? product.description,
    isBestSeller: specs?.isBestSeller === true,
    materials: specs?.materials?.trim() ? specs.materials.trim() : null,
    construction: clean(specs?.construction ?? null),
    dimensions: clean(specs?.dimensions ?? null),
  };
}

/** Attach per-combination dimensions (only filled values) to variants. */
export function withVariantDimensions<V extends ProductVariant>(slug: string, variants: V[]): V[] {
  const combos = getProductSpecs(slug)?.combinationDimensions ?? {};
  return variants.map((v) => ({ ...v, dimensions: clean(combos[v.label] ?? null) }));
}
