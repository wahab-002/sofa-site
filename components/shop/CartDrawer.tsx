"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Icon, { WhatsAppIcon } from "@/components/Icon";
import { formatPrice, whatsappLink } from "@/lib/site";
import { basketWhatsAppMessage } from "@/lib/basketOrder";
import { useShop } from "./ShopProvider";
import { CartLine } from "./CartLine";

export default function CartDrawer() {
  const { cartOpen, closeCart, cart, cartCount, cartSubtotal, ready } = useShop();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const firstPath = useRef(pathname);

  // Close when navigating to another page.
  useEffect(() => {
    if (firstPath.current !== pathname) {
      firstPath.current = pathname;
      closeCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [cartOpen, closeCart]);

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      <div className="absolute inset-0 animate-fade-in bg-navy-deep/60" onClick={closeCart} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-md animate-slide-in flex-col bg-ivory shadow-lift outline-none"
      >
        <div className="flex h-16 items-center justify-between bg-navy px-5 text-white">
          <h2 id="cart-drawer-title" className="flex items-center gap-2.5 font-display text-2xl font-semibold">
            <Icon name="bag" className="h-5 w-5" strokeWidth={1.7} />
            Your basket
            {ready && cartCount > 0 && <span className="font-body text-sm font-medium text-white/60">({cartCount})</span>}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close basket"
            className="flex h-10 w-10 items-center justify-center rounded-[3px] transition-colors hover:bg-white/10 hover:text-coral"
          >
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-coral">
              <Icon name="bag" className="h-8 w-8" strokeWidth={1.5} />
            </span>
            <p className="mt-5 font-display text-2xl font-semibold text-navy">Your basket is empty</p>
            <p className="mt-2 font-body text-sm text-graphite/60">Browse our sofas and add the ones you like.</p>
            <Link href="/shop/all" onClick={closeCart} className="btn btn-primary btn-md mt-6">
              Shop all sofas <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-stone overflow-y-auto px-5">
              {cart.map((item) => (
                <CartLine key={item.key} item={item} onNavigate={closeCart} compact />
              ))}
            </ul>
            <div className="border-t border-stone bg-white p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-body text-sm font-semibold uppercase tracking-[0.14em] text-graphite/55">Subtotal</span>
                <span className="price text-3xl leading-none">{formatPrice(cartSubtotal)}</span>
              </div>
              <p className="mt-1.5 font-body text-xs text-graphite/55">Free UK delivery · Cash on delivery · £0 deposit</p>
              <a
                href={whatsappLink(basketWhatsAppMessage(cart))}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="btn btn-primary btn-lg mt-4 w-full"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Send order on WhatsApp
              </a>
              <Link href="/cart" onClick={closeCart} className="btn btn-secondary btn-md mt-2.5 w-full">
                View basket
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
