"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { useShop } from "./ShopProvider";
import type { FavouriteItem } from "@/lib/shopStorage";

type Item = Omit<FavouriteItem, "addedAt">;

/** Heart toggle. "card" floats over a product card photo, "page" sits beside the product title. */
export default function FavouriteButton({
  item,
  variant = "card",
  className = "",
}: {
  item: Item;
  variant?: "card" | "page";
  className?: string;
}) {
  const { ready, isFavourite, toggleFavourite } = useShop();
  const pathname = usePathname();
  const active = ready && isFavourite(item.slug);
  const [pop, setPop] = useState(false);
  const label = active ? `Remove ${item.name} from favourites` : `Add ${item.name} to favourites`;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // On a product page, link back to the exact configuration page the visitor saved from.
    const added = toggleFavourite(variant === "page" && pathname.startsWith("/products/") ? { ...item, href: pathname } : item);
    if (added) {
      setPop(true);
      window.setTimeout(() => setPop(false), 350);
    }
  };

  if (variant === "page") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-label={label}
        title={label}
        className={`inline-flex h-11 items-center gap-2 rounded-[3px] border px-3.5 font-body text-sm font-semibold transition-colors ${
          active ? "border-coral bg-blush text-coral-deep" : "border-stone bg-white text-navy hover:border-navy/40"
        } ${className}`}
      >
        <Icon
          name="heart"
          className={`h-5 w-5 transition-transform ${active ? "fill-coral text-coral" : ""} ${pop ? "scale-125" : ""}`}
          strokeWidth={1.7}
        />
        {active ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-soft ring-1 ring-stone transition-[color,transform] hover:scale-105 ${
        active ? "text-coral" : "text-navy hover:text-coral"
      } ${className}`}
    >
      <Icon
        name="heart"
        className={`h-[18px] w-[18px] transition-transform ${active ? "fill-coral" : ""} ${pop ? "scale-125" : ""}`}
        strokeWidth={1.7}
      />
    </button>
  );
}
