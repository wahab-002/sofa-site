"use client";

import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { formatPrice } from "@/lib/site";
import { MAX_QUANTITY } from "@/lib/shopStorage";
import { useShop } from "./ShopProvider";
import type { CartItem } from "@/lib/shopStorage";

export function optionLines(item: CartItem): string[] {
  return [
    item.size ? `Size: ${item.size}` : "",
    item.style ? `Back style: ${item.style}` : "",
    item.colour ? `Colour: ${item.colour}` : "",
    item.extras && item.extras.length > 0 ? `Extras: ${item.extras.join(", ")}` : "",
  ].filter(Boolean);
}

export function CartLine({ item, onNavigate, compact = false }: { item: CartItem; onNavigate?: () => void; compact?: boolean }) {
  const { setQuantity, removeFromCart } = useShop();
  return (
    <li className="flex gap-4 py-4">
      <Link
        href={item.href}
        onClick={onNavigate}
        className={`relative flex-shrink-0 overflow-hidden rounded-[3px] bg-ivory ${compact ? "h-20 w-24" : "h-24 w-28 sm:h-28 sm:w-36"}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        {item.image ? (
          <Image src={item.image} alt="" fill sizes="144px" className="object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-navy/30">
            <Icon name="sofa" className="h-8 w-8" />
          </span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <Link href={item.href} onClick={onNavigate} className="font-display text-lg font-semibold leading-tight text-navy hover:text-coral-deep">
            {item.name}
          </Link>
          <p className="price whitespace-nowrap text-lg leading-tight">{formatPrice(item.unitPrice * item.quantity)}</p>
        </div>
        <ul className="mt-1 space-y-0.5 font-body text-xs text-graphite/60">
          {optionLines(item).map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <div className="inline-flex items-center rounded-[3px] border border-stone bg-white" role="group" aria-label={`Quantity for ${item.name}`}>
            <button
              type="button"
              onClick={() => setQuantity(item.key, item.quantity - 1)}
              aria-label={item.quantity === 1 ? `Remove ${item.name} from basket` : "Decrease quantity"}
              className="flex h-8 w-8 items-center justify-center text-navy transition-colors hover:text-coral"
            >
              <Icon name="minus" className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <span className="min-w-[1.75rem] text-center font-body text-sm font-semibold text-navy" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(item.key, item.quantity + 1)}
              disabled={item.quantity >= MAX_QUANTITY}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center text-navy transition-colors hover:text-coral disabled:opacity-30"
            >
              <Icon name="plus" className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeFromCart(item.key)}
            aria-label={`Remove ${item.name} from basket`}
            className="flex items-center gap-1.5 font-body text-xs font-medium text-graphite/60 transition-colors hover:text-coral-deep"
          >
            <Icon name="trash" className="h-4 w-4" strokeWidth={1.6} />
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
