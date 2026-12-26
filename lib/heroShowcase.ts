/** Homepage carousel slides. Prices are never stored here: app/page.tsx looks up each slide's
 * variant price from the database on every request. */
export type HeroSlide = {
  /** Product slug in the database. */
  productSlug: string;
  /** Path under /products. */
  href: string;
  name: string;
  image: string;
  colour: string;
  /** Short label shown on the card. */
  label: string;
  /** product_variants.label whose live price is shown. */
  variantLabel: string;
};

export const HERO_SLIDES: HeroSlide[] = [
  { productSlug: "atalian-sofa", href: "atalian-sofa/full-set", name: "Atalian Chesterfield", image: "/products/atalian/full-set/cream.webp", colour: "Cream", label: "Full Set", variantLabel: "3+2+1 Full Set" },
  { productSlug: "falcon-sofa", href: "falcon-sofa", name: "Falcon Sofa", image: "/products/falcon/photo-01.webp", colour: "Dark Grey", label: "3+2 Set", variantLabel: "3+2 Set" },
  { productSlug: "bishop-u-shape", href: "bishop-u-shape", name: "Bishop U-Shape Sofa", image: "/products/bishop/photo-01.webp", colour: "Olive", label: "U-Shape", variantLabel: "Standard U-Shape" },
  { productSlug: "lily-sofa", href: "lily-sofa/3-2-set", name: "Lily Sofa", image: "/products/lily/3-2-set/beige.webp", colour: "Beige", label: "3+2 Set", variantLabel: "3+2 Set" },
  { productSlug: "dino-sofa", href: "dino-sofa/3-2-set", name: "Dino Sofa", image: "/products/dino/3-2-set/beige-brown.webp", colour: "Beige & Brown", label: "3+2 Set", variantLabel: "3+2 Set" },
  { productSlug: "olympia-sofa", href: "olympia-sofa/full-set", name: "Olympia Chesterfield", image: "/products/olympia/photo-01.webp", colour: "Cream", label: "Full Set", variantLabel: "3+2+1 Full Set" },
  { productSlug: "malibu-sofa", href: "malibu-sofa", name: "Malibu Sofa", image: "/products/malibu/room-32-caramel.webp", colour: "Beige", label: "3+2 Set", variantLabel: "3+2 Set" },
];
