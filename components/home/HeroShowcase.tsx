"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { formatPrice } from "@/lib/site";
import type { HeroSlide } from "@/lib/heroShowcase";

export type HeroShowcaseItem = HeroSlide & {
  /** Live price from the database; hidden when the variant isn't found. */
  price: number | null;
};

export default function HeroShowcase({ items }: { items: HeroShowcaseItem[] }) {
  const featured = items;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || featured.length < 2) return;
    const id = setInterval(() => setActive((i) => (i + 1) % featured.length), 2500);
    return () => clearInterval(id);
  }, [paused, featured.length]);

  const item = featured[Math.min(active, featured.length - 1)];
  if (!item) return null;

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sand via-stone/60 to-sand"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[4/5] min-h-[320px] md:aspect-[5/4] md:min-h-[380px]">
        {featured.map((f, i) => (
          <Image
            key={f.href}
            src={f.image}
            alt={`${f.name} in ${f.colour}`}
            fill
            priority={i === 0}
            sizes="(max-width: 1024px) 100vw, 55vw"
            className={`object-cover transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/35 via-transparent to-transparent" />
      </div>

      <Link
        href={`/products/${item.href}`}
        className="group absolute left-5 top-5 z-20 rounded-2xl bg-white/95 p-4 shadow-soft backdrop-blur transition-transform hover:-translate-y-0.5 md:left-8 md:top-8"
      >
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.14em] text-clay">Featured</p>
        <p className="mt-0.5 font-display text-lg font-semibold text-charcoal">{item.name}</p>
        <p className="font-body text-sm text-charcoal/60">
          {item.label} · <span className="font-medium text-charcoal">{item.colour}</span>
          {item.price !== null && (
            <>
              {" "}
              · <span className="font-semibold text-forest">{formatPrice(item.price)}</span>
            </>
          )}
        </p>
        <span className="mt-2 inline-flex items-center gap-1 font-body text-xs font-medium text-forest">
          View sofa <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>

      <div className="absolute bottom-5 right-5 z-20 flex items-center gap-1.5 rounded-full bg-white/95 p-1.5 shadow-soft backdrop-blur md:bottom-8 md:right-8">
        {featured.map((f, i) => (
          <button
            key={f.href}
            onClick={() => setActive(i)}
            aria-label={`Show ${f.name}`}
            className={`h-2.5 w-2.5 rounded-full transition-all ${
              i === active ? "w-6 bg-forest" : "bg-charcoal/25 hover:bg-charcoal/45"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
