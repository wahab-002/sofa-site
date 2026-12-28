"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { ProductSummary } from "@/lib/types";
import SofaIllustration from "./SofaIllustration";
import Icon from "./Icon";
import { cardColour, cardIllustration } from "@/lib/illustration";
import { formatPrice } from "@/lib/site";
import { swatchStyle } from "./product/ProductGallery";
import PhotoComingSoon from "./product/PhotoComingSoon";

const designLabel: Record<string, string> = {
  chesterfield: "Chesterfield",
  "u-shape": "U-Shape",
  modular: "Modular",
};

const MAX_SWATCHES = 6;

export default function ProductCard({ product, index = 0 }: { product: ProductSummary; index?: number }) {
  const defaultColour = cardColour(product, index);
  const [colour, setColour] = useState(defaultColour);
  const extraColours = product.colours.length - MAX_SWATCHES;

  return (
    <Link
      href={
        product.href ??
        (product.slug === "atalian-sofa"
          ? "/products/atalian-sofa/full-set"
          : product.slug === "verona-sofa"
            ? "/products/verona-sofa/scatter-back/3-2-set"
            : product.slug === "lily-sofa"
              ? "/products/lily-sofa/3-2-set"
              : product.slug === "dino-sofa"
                ? "/products/dino-sofa/3-2-set"
                : product.slug === "olympia-sofa"
                  ? "/products/olympia-sofa/full-set"
                  : product.slug === "ashton-sofa"
                    ? "/products/ashton-sofa/3-2-set"
                    : product.slug === "harrison-sofa"
                      ? "/products/harrison-sofa/3-2-set"
                      : `/products/${product.slug}`)
      }
      className="group flex flex-col overflow-hidden rounded-[4px] border border-stone bg-white transition-[border-color,box-shadow] duration-500 hover:border-navy/25 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt ?? product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
        ) : product.photo_coming_soon ? (
          <div className="absolute inset-0">
            <PhotoComingSoon compact />
          </div>
        ) : (
          <div className="absolute inset-x-[9%] bottom-[12%] top-[22%] flex items-end transition-transform duration-700 group-hover:scale-[1.04]">
            <SofaIllustration spec={cardIllustration(product)} colour={colour} className="h-full w-full" title={product.name} />
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 flex gap-1.5 whitespace-nowrap md:left-3 md:top-3">
          {product.isBestSeller === true && (
            <span className="badge badge-coral">
              Best seller
            </span>
          )}
          {designLabel[product.design_type] && (
            <span className="badge hidden bg-white/95 text-navy sm:inline-flex">
              {designLabel[product.design_type]}
            </span>
          )}
        </div>

        <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-[3px] bg-coral text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Icon name="arrow" className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 md:p-6">
        {product.colours.length <= 1 ? (
          <p className="mb-3 flex h-4 items-center gap-1.5 font-body text-xs text-charcoal/50">
            <span className="h-4 w-4 flex-shrink-0 rounded-full ring-1 ring-charcoal/15" style={{ backgroundColor: colour }} />
            <span className="truncate">{(product.colours[0]?.name ?? "Colour").replace(/\s*\(.*\)/, "")} only</span>
          </p>
        ) : (
          <div className="mb-3 flex h-4 items-center gap-1.5" onMouseLeave={() => setColour(defaultColour)}>
            {product.colours.slice(0, MAX_SWATCHES).map((c) => (
              <span
                key={c.name}
                title={c.name}
                onMouseEnter={() => setColour(c.hex_code)}
                className={`h-4 w-4 rounded-full ring-1 ring-charcoal/15 transition-transform hover:scale-125 ${
                  !product.image && colour === c.hex_code ? "ring-2 ring-charcoal/60 ring-offset-1" : ""
                }`}
                style={swatchStyle(c)}
              />
            ))}
            {extraColours > 0 && <span className="font-body text-xs text-charcoal/50">+{extraColours}</span>}
          </div>
        )}

        <h3 className="font-display text-xl font-semibold leading-tight text-navy transition-colors group-hover:text-coral-deep md:text-2xl">{product.name}</h3>
        <p className="mt-1 line-clamp-1 font-body text-[13px] text-graphite/60 md:text-sm">{product.tagline}</p>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-stone pt-4 mt-4">
          <div>
            <p className="font-body text-[10px] font-semibold uppercase tracking-[0.16em] text-graphite/50">{product.price_label ?? "From"}</p>
            <p className="price mt-1 text-2xl leading-none md:text-[1.75rem]">{formatPrice(product.from_price)}</p>
          </div>
          {product.set_price && product.set_price !== product.from_price && (
            <p className="text-right font-body text-[11px] leading-tight text-graphite/60">
              3+2 set
              <span className="price-sale mt-1 block text-lg leading-none">{formatPrice(product.set_price)}</span>
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
