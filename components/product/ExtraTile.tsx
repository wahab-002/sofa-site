"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";

type Props = {
  name: string;
  /** Price text as shown on the tile, e.g. "+£129". */
  price: string;
  selected: boolean;
  onToggle: () => void;
  /** Real photo of this extra in the selected colour, or null for the neutral placeholder. */
  src: string | null;
  alt: string;
};

/**
 * Shared optional-extra tile (footstool, swivel chair, coffee table, …).
 * Styled like the size selection tiles: same border, radius, selected state and hover.
 * The whole tile toggles the extra. A small expand button on the photo opens the lightbox
 * without toggling. No photo = neutral placeholder icon, never an invented image.
 */
export default function ExtraTile({ name, price, selected, onToggle, src, alt }: Props) {
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => setFailed(false), [src]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const showPhoto = !!src && !failed;

  const openPhoto = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  const lightbox = open && src && (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-navy px-4 py-16 md:px-16"
      onClick={(e) => {
        e.stopPropagation();
        setOpen(false);
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(false);
        }}
        aria-label="Close fullscreen image"
        className="absolute right-3 top-3 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-white text-charcoal shadow-lift md:right-6 md:top-6 md:h-14 md:w-14"
      >
        <Icon name="close" className="h-6 w-6 md:h-7 md:w-7" strokeWidth={2.4} />
      </button>
      <div className="relative h-full w-full max-w-[min(98vw,1600px)]" onClick={(e) => e.stopPropagation()}>
        <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" priority />
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        className={`rounded-2xl border p-3.5 text-left transition-all ${
          selected ? "border-navy bg-white ring-1 ring-navy" : "border-stone bg-white hover:border-navy/40"
        }`}
      >
        <span className="relative mb-2.5 block aspect-[4/3] w-full overflow-hidden rounded-xl bg-sand">
          {showPhoto ? (
            <Image
              src={src!}
              alt={alt}
              fill
              sizes="(max-width: 640px) 45vw, 220px"
              className="object-cover"
              onError={() => setFailed(true)}
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-charcoal/30" aria-hidden="true">
              <Icon name="sofa" className="h-10 w-10" strokeWidth={1.4} />
            </span>
          )}
          {showPhoto && (
            <span
              role="button"
              tabIndex={0}
              aria-label={`View larger image: ${alt}`}
              onClick={openPhoto}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") openPhoto(e);
              }}
              className="absolute bottom-1.5 right-1.5 z-10 flex h-8 w-8 cursor-zoom-in items-center justify-center rounded-full bg-white/90 text-charcoal shadow-soft backdrop-blur"
            >
              <Icon name="plus" className="h-4 w-4" strokeWidth={2.4} />
            </span>
          )}
        </span>
        <span className="block font-body text-sm font-semibold text-charcoal">{name}</span>
        <span className="mt-0.5 block font-body text-sm text-charcoal/60">{price}</span>
      </button>
      {mounted && lightbox ? createPortal(lightbox, document.body) : null}
    </>
  );
}
