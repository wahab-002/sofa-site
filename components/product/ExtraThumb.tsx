"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";

/**
 * Shared add-on thumbnail (footstool, swivel chair, …) for every product configurator.
 * Larger than the old inline thumbs. Click opens the full photo in a lightbox.
 * Only render this when a real photo exists for the extra in the selected colour.
 * It sits inside the extra's toggle button, so it uses a span (not a nested button)
 * and stops the click from toggling the extra.
 */
export default function ExtraThumb({ src, alt }: { src: string; alt: string }) {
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

  if (failed) return null;

  const openPhoto = (e: React.SyntheticEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  const lightbox = open && (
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
      <span
        role="button"
        tabIndex={0}
        aria-label={`View larger image: ${alt}`}
        onClick={openPhoto}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") openPhoto(e);
        }}
        className="relative block h-20 w-24 flex-shrink-0 cursor-zoom-in overflow-hidden rounded-xl bg-sand ring-1 ring-stone md:h-24 md:w-32"
      >
        <Image src={src} alt={alt} fill sizes="128px" className="object-cover" onError={() => setFailed(true)} />
      </span>
      {mounted && lightbox ? createPortal(lightbox, document.body) : null}
    </>
  );
}
