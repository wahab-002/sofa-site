"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { useShop } from "./ShopProvider";
import type { CartItem } from "@/lib/shopStorage";

export type BasketSelection = Omit<CartItem, "key" | "quantity" | "href"> & { href?: string };

/** "Add to basket" for product pages. Saves the current selection and opens the basket drawer. */
export default function AddToBasket({ selection, className = "" }: { selection: BasketSelection; className?: string }) {
  const { addToCart } = useShop();
  const pathname = usePathname();
  return (
    <button
      type="button"
      onClick={() => addToCart({ ...selection, href: selection.href ?? pathname })}
      className={`btn btn-navy btn-lg w-full ${className}`}
    >
      <Icon name="bag" className="h-5 w-5" strokeWidth={1.7} />
      Add to basket
    </button>
  );
}

/** Records a product page visit for "Recently viewed" on the account page. */
export function TrackRecentlyViewed({
  item,
}: {
  item: { slug: string; name: string; image: string | null; price: number };
}) {
  const { ready, addRecent } = useShop();
  const pathname = usePathname();
  const { slug, name, image, price } = item;
  useEffect(() => {
    if (!ready) return;
    addRecent({ slug, name, image, price, href: pathname });
    // addRecent is stable enough; re-run only when the product or page changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, slug, name, image, price, pathname]);
  return null;
}
