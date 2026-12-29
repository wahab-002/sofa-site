// Browser storage helpers for favourites, basket and recently viewed.
// Everything lives in localStorage on the visitor's device; nothing is sent to a server.

export type FavouriteItem = {
  slug: string;
  name: string;
  href: string;
  image: string | null;
  price: number;
  priceLabel?: string | null;
  tagline?: string | null;
  addedAt: number;
};

export type CartItem = {
  /** Unique per product + size + style + colour + extras combination. */
  key: string;
  slug: string;
  name: string;
  href: string;
  image: string | null;
  size?: string | null;
  style?: string | null;
  colour?: string | null;
  extras?: string[];
  /** Price for one of this configuration, including any selected extras. */
  unitPrice: number;
  quantity: number;
};

export type RecentItem = {
  slug: string;
  name: string;
  href: string;
  image: string | null;
  price: number;
  viewedAt: number;
};

export const STORAGE_KEYS = {
  favourites: "tsh-favourites-v1",
  cart: "tsh-cart-v1",
  recent: "tsh-recent-v1",
} as const;

export const MAX_RECENT = 8;
export const MAX_QUANTITY = 10;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode, quota) */
  }
}

/** Default product page for a model, matching the links used on product cards. */
export function defaultProductHref(slug: string, href?: string | null): string {
  if (href) return href;
  switch (slug) {
    case "atalian-sofa":
      return "/products/atalian-sofa/full-set";
    case "verona-sofa":
      return "/products/verona-sofa/scatter-back/3-2-set";
    case "lily-sofa":
    case "dino-sofa":
    case "ashton-sofa":
    case "harrison-sofa":
      return `/products/${slug}/3-2-set`;
    case "olympia-sofa":
      return "/products/olympia-sofa/full-set";
    default:
      return `/products/${slug}`;
  }
}

export function cartKey(parts: {
  slug: string;
  size?: string | null;
  style?: string | null;
  colour?: string | null;
  extras?: string[];
}) {
  return [parts.slug, parts.size ?? "", parts.style ?? "", parts.colour ?? "", [...(parts.extras ?? [])].sort().join("+")]
    .map((p) => p.trim().toLowerCase())
    .join("|");
}
