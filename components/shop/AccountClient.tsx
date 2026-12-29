"use client";

import Image from "next/image";
import Link from "next/link";
import Icon, { WhatsAppIcon } from "@/components/Icon";
import { WHATSAPP_DISPLAY, formatPrice, whatsappLink } from "@/lib/site";
import { useShop } from "./ShopProvider";

export default function AccountClient() {
  const { ready, favourites, cartCount, recent } = useShop();

  const tiles = [
    {
      href: "/favourites",
      icon: "heart",
      title: "Favourites",
      text: ready && favourites.length > 0 ? `${favourites.length} saved sofa${favourites.length === 1 ? "" : "s"}` : "Sofas you have saved",
    },
    {
      href: "/cart",
      icon: "bag",
      title: "Basket",
      text: ready && cartCount > 0 ? `${cartCount} item${cartCount === 1 ? "" : "s"} in your basket` : "Review and send your order",
    },
    { href: "/delivery", icon: "truck", title: "Delivery", text: "Free UK delivery, 3-5 working days" },
    { href: "/returns", icon: "shield", title: "Returns", text: "Our returns and refunds policy" },
    { href: "/contact", icon: "chat", title: "Contact", text: "Questions? Get in touch" },
  ];

  return (
    <section className="container-site py-10 md:py-14">
      <div className="rounded-[4px] bg-navy px-6 py-8 text-white md:px-10 md:py-10">
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">Welcome</p>
        <h1 className="mt-2 font-display text-4xl font-semibold md:text-5xl">My Account</h1>
        <p className="mt-2 max-w-xl font-body text-white/70">
          Your favourites, basket and recently viewed sofas are saved on this device. No sign-in needed.
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="group flex items-center gap-4 rounded-[4px] border border-stone bg-white p-5 transition-colors hover:border-navy/30"
          >
            <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-blush text-coral">
              <Icon name={t.icon} className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl font-semibold text-navy group-hover:text-coral-deep">{t.title}</span>
              <span className="block font-body text-sm text-graphite/60">{t.text}</span>
            </span>
            <Icon name="arrow" className="h-4 w-4 text-graphite/40" />
          </Link>
        ))}
        <a
          href={whatsappLink("Hi The Sofa Hub, I have a question.")}
          target="_blank"
          rel="nofollow noopener noreferrer"
          className="group flex items-center gap-4 rounded-[4px] border border-stone bg-white p-5 transition-colors hover:border-navy/30"
        >
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-whatsapp/10 text-whatsapp">
            <WhatsAppIcon className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl font-semibold text-navy group-hover:text-coral-deep">WhatsApp</span>
            <span className="block font-body text-sm text-graphite/60">{WHATSAPP_DISPLAY}</span>
          </span>
          <Icon name="arrow" className="h-4 w-4 text-graphite/40" />
        </a>
      </div>

      <div className="mt-12">
        <h2 className="font-display text-3xl font-semibold text-navy">Recently viewed</h2>
        {!ready ? (
          <div className="mt-6 h-32" aria-hidden="true" />
        ) : recent.length === 0 ? (
          <p className="mt-3 font-body text-graphite/60">
            Sofas you look at will appear here.{" "}
            <Link href="/shop/all" className="font-semibold text-navy underline underline-offset-2 hover:text-coral-deep">
              Browse all sofas
            </Link>
          </p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {recent.map((r) => (
              <li key={r.slug}>
                <Link href={r.href} className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-stone bg-white">
                  <span className="relative block aspect-[4/3] overflow-hidden bg-ivory">
                    {r.image ? (
                      <Image src={r.image} alt={r.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-navy/30">
                        <Icon name="sofa" className="h-10 w-10" />
                      </span>
                    )}
                  </span>
                  <span className="flex flex-1 flex-col p-3.5">
                    <span className="font-display text-lg font-semibold leading-tight text-navy group-hover:text-coral-deep">{r.name}</span>
                    <span className="mt-1 font-body text-xs text-graphite/55">
                      From <span className="price text-base">{formatPrice(r.price)}</span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
