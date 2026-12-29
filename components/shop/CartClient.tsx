"use client";

import Link from "next/link";
import Icon, { WhatsAppIcon } from "@/components/Icon";
import { formatPrice, whatsappLink } from "@/lib/site";
import { basketWhatsAppMessage } from "@/lib/basketOrder";
import { useShop } from "./ShopProvider";
import { CartLine } from "./CartLine";

export default function CartClient() {
  const { ready, cart, cartCount, cartSubtotal, clearCart } = useShop();

  return (
    <section className="container-site py-10 md:py-14">
      <p className="eyebrow">Your order</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-navy md:text-5xl">My Basket</h1>

      {!ready ? (
        <div className="mt-10 h-40" aria-hidden="true" />
      ) : cart.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-[4px] border border-stone bg-white px-6 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-coral">
            <Icon name="bag" className="h-8 w-8" strokeWidth={1.5} />
          </span>
          <h2 className="mt-5 font-display text-3xl font-semibold text-navy">Your basket is empty</h2>
          <p className="mt-2 max-w-md font-body text-graphite/60">
            Choose a sofa, pick your size and colour, then tap “Add to basket”.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/shop/all" className="btn btn-primary btn-lg">
              Browse all sofas <Icon name="arrow" className="h-5 w-5" />
            </Link>
            <Link href="/favourites" className="btn btn-secondary btn-lg">
              View favourites
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-10">
          <div className="rounded-[4px] border border-stone bg-white px-4 sm:px-6">
            <ul className="divide-y divide-stone">
              {cart.map((item) => (
                <CartLine key={item.key} item={item} />
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-stone py-4">
              <Link href="/shop/all" className="link-arrow">
                Continue shopping
              </Link>
              <button type="button" onClick={clearCart} className="font-body text-xs font-medium text-graphite/60 hover:text-coral-deep">
                Clear basket
              </button>
            </div>
          </div>

          <aside className="h-fit rounded-[4px] bg-white p-5 ring-1 ring-stone md:p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-semibold text-navy">Order summary</h2>
            <dl className="mt-4 space-y-2 border-t border-stone pt-4 font-body text-sm text-graphite/70">
              <div className="flex justify-between">
                <dt>Items</dt>
                <dd>{cartCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd className="font-medium text-navy">Free</dd>
              </div>
              <div className="flex justify-between border-t border-stone pt-3 text-base">
                <dt className="font-semibold text-navy">Subtotal</dt>
                <dd className="price text-3xl leading-none">{formatPrice(cartSubtotal)}</dd>
              </div>
            </dl>
            <a
              href={whatsappLink(basketWhatsAppMessage(cart))}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="btn btn-primary btn-lg mt-5 w-full"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Send order on WhatsApp
            </a>
            <p className="mt-3 text-center font-body text-xs text-graphite/55">
              Cash on delivery · £0 deposit. We confirm your delivery slot on WhatsApp.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
