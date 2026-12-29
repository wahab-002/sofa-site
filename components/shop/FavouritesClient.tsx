"use client";

import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { formatPrice } from "@/lib/site";
import { useShop } from "./ShopProvider";

export default function FavouritesClient() {
  const { ready, favourites, removeFavourite } = useShop();

  return (
    <section className="container-site py-10 md:py-14">
      <p className="eyebrow">Saved for later</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold text-navy md:text-5xl">My Favourites</h1>
        {ready && favourites.length > 0 && (
          <p className="font-body text-sm text-graphite/60">
            {favourites.length} sofa{favourites.length === 1 ? "" : "s"} saved
          </p>
        )}
      </div>

      {!ready ? (
        <div className="mt-10 h-40" aria-hidden="true" />
      ) : favourites.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-[4px] border border-stone bg-white px-6 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-coral">
            <Icon name="heart" className="h-8 w-8" strokeWidth={1.5} />
          </span>
          <h2 className="mt-5 font-display text-3xl font-semibold text-navy">No favourites yet</h2>
          <p className="mt-2 max-w-md font-body text-graphite/60">
            Tap the heart on any sofa to save it here. Your favourites stay on this device, so you can come back to them any time.
          </p>
          <Link href="/shop/all" className="btn btn-primary btn-lg mt-7">
            Browse all sofas <Icon name="arrow" className="h-5 w-5" />
          </Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {favourites.map((f) => (
            <li key={f.slug} className="group relative flex flex-col overflow-hidden rounded-[4px] border border-stone bg-white">
              <Link href={f.href} className="relative block aspect-[4/3] overflow-hidden bg-ivory">
                {f.image ? (
                  <Image src={f.image} alt={f.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-navy/30">
                    <Icon name="sofa" className="h-12 w-12" />
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => removeFavourite(f.slug)}
                aria-label={`Remove ${f.name} from favourites`}
                title="Remove from favourites"
                className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-coral shadow-soft ring-1 ring-stone transition-transform hover:scale-105"
              >
                <Icon name="heart" className="h-[18px] w-[18px] fill-coral" strokeWidth={1.7} />
              </button>
              <div className="flex flex-1 flex-col p-4">
                <Link href={f.href} className="font-display text-xl font-semibold leading-tight text-navy hover:text-coral-deep">
                  {f.name}
                </Link>
                {f.tagline && <p className="mt-1 line-clamp-1 font-body text-[13px] text-graphite/60">{f.tagline}</p>}
                <div className="mt-auto flex items-end justify-between gap-2 border-t border-stone pt-3">
                  <div>
                    <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-graphite/50">{f.priceLabel ?? "From"}</p>
                    <p className="price mt-1 text-2xl leading-none">{formatPrice(f.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFavourite(f.slug)}
                    className="font-body text-xs font-medium text-graphite/60 underline-offset-2 hover:text-coral-deep hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
