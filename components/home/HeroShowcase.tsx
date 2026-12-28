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
      className="relative overflow-hidden rounded-[4px] bg-stone"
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
              </div>

      <Link
        href={`/products/${item.href}`}
        className="group absolute bottom-4 left-4 z-20 max-w-[78%] rounded-[3px] border-l-2 border-coral bg-white px-5 py-4 shadow-soft transition-colors md:bottom-7 md:left-7"
      >
        <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] text-coral-deep">Featured</p>
        <p className="mt-1 font-display text-2xl font-semibold leading-tight text-navy">{item.name}</p>
        <p className="font-body text-sm text-graphite/65">
          {item.label} · <span className="font-medium text-graphite">{item.colour}</span>
          {item.price !== null && (
            <>
              {" "}
              · <span className="font-semibold text-navy">{formatPrice(item.price)}</span>
            </>
          )}
        </p>
        <span className="mt-2 inline-flex items-center gap-1 font-body text-xs font-semibold text-navy transition-colors group-hover:text-coral-deep">
          View sofa <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>

      <div className="absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1.5 md:right-7 md:top-7">
        {featured.map((f, i) => (
          <button
            key={f.href}
            onClick={() => setActive(i)}
            aria-label={`Show ${f.name}`}
            className={`h-1.5 w-1.5 rounded-full transition-all ${
              i === active ? "w-5 bg-coral" : "bg-navy/25 hover:bg-navy/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
