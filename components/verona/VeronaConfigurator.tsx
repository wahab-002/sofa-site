"use client";

import FavouriteButton from "@/components/shop/FavouriteButton";
import AddToBasket, { TrackRecentlyViewed } from "@/components/shop/AddToBasket";
import { defaultProductHref } from "@/lib/shopStorage";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ProductWithDetails, ProductExtra } from "@/lib/types";
import type { VeronaConfig, VeronaConfigId, VeronaStyle } from "@/lib/verona";
import { VERONA_COLOURS, VERONA_CONFIGS, VERONA_FOOTSTOOL_LABEL, VERONA_STYLES, VERONA_SWIVEL_LABEL, veronaFootstoolPhoto, veronaSwivelPhoto, veronaPhoto, veronaPhotoExists } from "@/lib/verona";
import { PHOTO_COMING_SOON } from "@/lib/cornerPhotos";
import { formatPrice, whatsappLink } from "@/lib/site";
import ProductCraftsmanship from "../product/ProductCraftsmanship";
import WhatsAppButton from "@/components/WhatsAppButton";
import Icon, { WhatsAppIcon } from "@/components/Icon";
import ProductImageViewer from "@/components/product/ProductImageViewer";
import { dbPhotoFor } from "@/lib/dbPhotos";

type Props = {
  product: ProductWithDetails;
  style: VeronaStyle;
  config: VeronaConfig;
  children?: React.ReactNode;
};

function isLight(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

function configIdForVariant(label: string, fallback: VeronaConfigId): VeronaConfigId {
  return VERONA_CONFIGS.find((c) => c.variantLabel === label)?.id ?? fallback;
}

export default function VeronaConfigurator({ product, style, config, children }: Props) {
  const router = useRouter();
  const variant =
    product.variants.find((v) => v.label === config.variantLabel) ?? product.variants[0] ?? null;

  const colourOptions = useMemo(
    () =>
      VERONA_COLOURS.map((c) => {
        const match = product.colours.find((pc) => pc.name === c.name);
        return {
          id: match?.id ?? `verona-${c.file}`,
          name: c.name,
          hex_code: c.hex,
          file: c.file,
        };
      }),
    [product.colours],
  );

  const [colour, setColour] = useState(colourOptions.find((c) => c.name === "Grey") ?? colourOptions[0]);
  const [comboVariant, setComboVariant] = useState(variant);
  const [selectedExtras, setSelectedExtras] = useState<ProductExtra[]>([]);

  const activeVariant = config.mode === "set" ? comboVariant : variant;
  const basePrice = activeVariant?.price_gbp ?? product.base_price;
  const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price_gbp, 0);
  const price = basePrice + extrasTotal;
  const photoConfigId =
    config.mode === "set" && activeVariant
      ? configIdForVariant(activeVariant.label, config.id)
      : config.id;
  const photoLabel = VERONA_CONFIGS.find((c) => c.id === photoConfigId)?.variantLabel ?? config.variantLabel;
  // Live Supabase photo for this exact back style + combination + colour first, then the bundled photo.
  const photoSrc = (s: { id: string; label: string }, c: { name: string; file: string }): string | null =>
    dbPhotoFor(product.images, { variantLabel: photoLabel, style: s.label, colour: c.name })?.src ??
    (veronaPhotoExists(s.id as typeof style.id, c.file) ? veronaPhoto(s.id as typeof style.id, photoConfigId, c.file) : null);
  const photo = photoSrc(style, colour);
  // Optional matching footstool: live Supabase photo for this colour first, then the bundled photo.
  const footstoolExtra = product.extras.find((e) => e.name === VERONA_FOOTSTOOL_LABEL) ?? null;
  const footstoolSelected = !!footstoolExtra && selectedExtras.some((e) => e.id === footstoolExtra.id);
  const footstoolSrc = (c: { name: string; file: string }) =>
    dbPhotoFor(product.images, { variantLabel: VERONA_FOOTSTOOL_LABEL, colour: c.name })?.src ?? veronaFootstoolPhoto(c.file);
  const footstoolPhoto = footstoolSrc(colour);
  // Optional swivel chair: live Supabase photo for this colour first, then the bundled photo.
  const swivelExtra = product.extras.find((e) => e.name === VERONA_SWIVEL_LABEL) ?? null;
  const swivelSelected = !!swivelExtra && selectedExtras.some((e) => e.id === swivelExtra.id);
  const swivelSrc = (c: { name: string; file: string }) =>
    dbPhotoFor(product.images, { variantLabel: VERONA_SWIVEL_LABEL, colour: c.name })?.src ?? veronaSwivelPhoto(c.file);
  const swivelPhoto = swivelSrc(colour);
  const sofaGallery = useMemo(
    () =>
      colourOptions.flatMap((c) => {
        const src = photoSrc(style, c);
        return src ? [{ src, alt: `Verona ${style.label} ${activeVariant?.label ?? config.label} in ${c.name}` }] : [];
      }),
    [colourOptions, style.id, style.label, photoConfigId, activeVariant?.label, config.label, photoLabel, product.images],
  );
  const gallery = [
    ...sofaGallery,
    ...(footstoolSelected ? [{ src: footstoolPhoto, alt: `Verona matching footstool in ${colour.name}` }] : []),
    ...(swivelSelected ? [{ src: swivelPhoto, alt: `Verona swivel chair in ${colour.name}` }] : []),
  ];

  const setVariants = product.variants.filter((v) =>
    VERONA_CONFIGS.some((c) => c.variantLabel === v.label),
  );

  const toggleExtra = (extra: ProductExtra) => {
    setSelectedExtras((prev) =>
      prev.find((e) => e.id === extra.id) ? prev.filter((e) => e.id !== extra.id) : [...prev, extra],
    );
  };

  const whatsappMessage = [
    `Hi, I'd like to order the ${product.name}.`,
    `Style: ${style.label}`,
    `Configuration: ${activeVariant?.label ?? config.label}`,
    `Colour: ${colour.name}`,
    selectedExtras.length > 0
      ? `Extras: ${selectedExtras.map((e) => `${e.name} (+£${e.price_gbp})`).join(", ")}`
      : "",
    `Total: £${price.toLocaleString("en-GB")}`,
    "Please confirm availability and delivery.",
  ]
    .filter(Boolean)
    .join("\n");

  let step = 0;

  return (
    <>
      <TrackRecentlyViewed item={{ slug: product.slug, name: product.name, image: photo ?? null, price: price }} />
      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          {photo ? (
            <ProductImageViewer
              key={photo}
              src={photo}
              alt={`Verona ${style.label} ${activeVariant?.label ?? config.label} in ${colour.name}`}
              gallery={gallery}
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              roundedClassName="rounded-md"
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-md bg-sand px-6 text-center font-body text-sm text-charcoal/60">
              {PHOTO_COMING_SOON}
            </div>
          )}
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-1.5">
            {colourOptions.map((c) => (
              <button
                key={c.file}
                onClick={() => setColour(c)}
                aria-label={`Show ${c.name}`}
                className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                  colour.file === c.file ? "ring-charcoal" : "ring-transparent opacity-80 hover:opacity-100"
                }`}
              >
                {photoSrc(style, c) ? (
                  <Image
                    src={photoSrc(style, c)!}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-sand px-1 text-center font-body text-[10px] leading-tight text-charcoal/60">
                    Photo coming soon
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <p className="eyebrow">Verona Collection</p>
          <div className="mt-2 flex items-start justify-between gap-3">

          <h1 className="font-display text-4xl font-semibold leading-tight text-charcoal md:text-5xl">
            {product.name}
          </h1>
            <FavouriteButton
            variant="page"
            item={{
              slug: product.slug,
              name: product.name,
              href: defaultProductHref(product.slug),
              image: photo ?? null,
              price: price,
              tagline: product.tagline,
            }}
          />
          </div>
          <p className="mt-2 font-body text-lg text-charcoal/60">
            {style.label} · {config.label} · {product.tagline}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="font-display text-3xl font-semibold text-charcoal">{formatPrice(price)}</span>
            <span className="rounded-full bg-forest/10 px-3 py-1 font-body text-xs font-semibold text-forest">
              Free UK delivery
            </span>
            <span className="rounded-full bg-gold/20 px-3 py-1 font-body text-xs font-semibold text-clay">£0 deposit</span>
          </div>

          <div className="mt-8 space-y-8">
            {config.mode === "set" && (
              <Section step={++step} title="Choose your combination" value={activeVariant?.label}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {setVariants.map((v) => {
                    const active = activeVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setComboVariant(v)}
                        className={`rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? "border-navy bg-white ring-1 ring-navy"
                            : "border-stone bg-white hover:border-navy/40"
                        }`}
                      >
                        <span className="block font-body text-sm font-semibold text-charcoal">{v.label}</span>
                        <span className="mt-0.5 block font-body text-sm text-charcoal/60">{formatPrice(v.price_gbp)}</span>
                      </button>
                    );
                  })}
                </div>
              </Section>
            )}

            <Section step={++step} title="Choose your colour" value={colour.name}>
              <div className="flex flex-wrap gap-2">
                {colourOptions.map((c) => {
                  const active = colour.file === c.file;
                  return (
                    <button
                      key={c.file}
                      onClick={() => setColour(c)}
                      title={c.name}
                      aria-label={c.name}
                      className={`group relative h-10 w-10 rounded-full transition-transform ${
                        active ? "ring-2 ring-coral ring-offset-2 ring-offset-ivory" : "hover:scale-110"
                      }`}
                    >
                      <span
                        className="absolute inset-0 rounded-full ring-1 ring-inset ring-charcoal/15"
                        style={{ backgroundColor: c.hex_code }}
                      />
                      {active && (
                        <Icon
                          name="check"
                          strokeWidth={2.6}
                          className={`absolute inset-0 m-auto h-5 w-5 ${isLight(c.hex_code) ? "text-charcoal" : "text-white"}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 font-body text-sm text-charcoal/55">
                Selected: {colour.name}
                <span className="text-charcoal/40"> · more colours coming soon</span>
              </p>
            </Section>

            <Section step={++step} title="Choose your back style" value={style.label}>
              <div className="grid grid-cols-2 gap-3">
                {VERONA_STYLES.map((s) => {
                  const active = style.id === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (s.id === style.id) return;
                        router.push(`/products/verona-sofa/${s.id}/${config.id}`);
                      }}
                      className={`overflow-hidden rounded-2xl border text-left transition-all ${
                        active
                          ? "border-navy bg-white ring-1 ring-navy"
                          : "border-stone bg-white hover:border-navy/40"
                      }`}
                    >
                      <span className="relative block aspect-[4/3] bg-sand">
                        {photoSrc(s, colour) ? (
                          <Image
                            src={photoSrc(s, colour)!}
                            alt={`${s.label} Verona`}
                            fill
                            sizes="(max-width: 1024px) 45vw, 200px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center px-2 text-center font-body text-xs text-charcoal/60">
                            Photo coming soon
                          </span>
                        )}
                      </span>
                      <span className="block px-3 py-2.5">
                        <span className="block font-body text-sm font-semibold text-charcoal">{s.label}</span>
                        <span className="mt-0.5 block font-body text-xs text-charcoal/55">{s.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Section>

            {product.extras.length > 0 && (
              <Section step={++step} title="Complete the look" value="Optional">
                <div className="space-y-2">
                  {product.extras.map((e) => {
                    const isSelected = !!selectedExtras.find((s) => s.id === e.id);
                    return (
                      <button
                        key={e.id}
                        onClick={() => toggleExtra(e)}
                        aria-pressed={isSelected}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                          isSelected
                            ? "border-navy bg-white ring-1 ring-navy"
                            : "border-stone bg-white hover:border-navy/40"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
                              isSelected ? "border-navy bg-navy text-white" : "border-charcoal/25 bg-white"
                            }`}
                          >
                            {isSelected && <Icon name="check" className="h-4 w-4" strokeWidth={2.6} />}
                          </span>
                          <span className="font-body text-sm font-medium text-charcoal">{e.name}</span>
                          {isSelected && e.name === VERONA_FOOTSTOOL_LABEL && (
                            <span className="relative block h-12 w-14 flex-shrink-0 overflow-hidden rounded-md bg-sand">
                              <Image
                                src={footstoolPhoto}
                                alt={`Matching footstool in ${colour.name}`}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            </span>
                          )}
                          {isSelected && e.name === VERONA_SWIVEL_LABEL && (
                            <span className="relative block h-12 w-14 flex-shrink-0 overflow-hidden rounded-md bg-sand">
                              <Image
                                src={swivelPhoto}
                                alt={`Swivel chair in ${colour.name}`}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            </span>
                          )}
                        </span>
                        <span className="font-body text-sm font-semibold text-charcoal">+{formatPrice(e.price_gbp)}</span>
                      </button>
                    );
                  })}
                </div>
              </Section>
            )}
          </div>

          <div id="order" className="mt-8 rounded-[4px] bg-white p-5 ring-1 ring-stone md:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-charcoal/45">Your total</p>
                <p className="mt-1 font-display text-4xl font-semibold leading-none text-charcoal">{formatPrice(price)}</p>
              </div>
              <p className="text-right font-body text-sm text-charcoal/55">
                Pay today <span className="block font-semibold text-forest">£0</span>
              </p>
            </div>
            <ul className="mt-4 space-y-1 border-t border-stone pt-4 font-body text-sm text-charcoal/65">
              <li className="flex justify-between gap-3">
                <span>
                  {style.label}
                  {` · ${activeVariant?.label ?? config.label}`}
                  {` · ${colour.name}`}
                </span>
                <span className="flex-shrink-0">{formatPrice(basePrice)}</span>
              </li>
              {selectedExtras.map((e) => (
                <li key={e.id} className="flex justify-between">
                  <span>{e.name}</span>
                  <span>+{formatPrice(e.price_gbp)}</span>
                </li>
              ))}
              <li className="flex justify-between">
                <span>Delivery</span>
                <span className="font-medium text-forest">Free</span>
              </li>
            </ul>

            <WhatsAppButton message={whatsappMessage} className="mt-5" />
            <AddToBasket
              className="mt-3"
              selection={{
                slug: product.slug,
                name: product.name,
                image: photo ?? null,
                size: activeVariant?.label ?? config.label,
                style: style.label,
                colour: colour?.name ?? null,
                extras: selectedExtras.map((e) => e.name),
                unitPrice: price,
              }}
            />

            <div className="mt-4 grid grid-cols-3 gap-2 text-center font-body text-xs text-charcoal/60">
              {[
                { icon: "truck" as const, label: "Free UK delivery" },
                { icon: "cash" as const, label: "Cash on delivery" },
                { icon: "shield" as const, label: "No deposit" },
              ].map((t) => (
                <span key={t.label} className="flex flex-col items-center gap-1.5 rounded-[4px] border border-stone bg-white px-2 py-2.5">
                  <Icon name={t.icon} className="h-5 w-5 text-coral" />
                  {t.label}
                </span>
              ))}
            </div>
          </div>

          <ProductCraftsmanship productName="Verona Sofa" product={product} />

          {children}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-body text-xs text-charcoal/55">
              {style.shortLabel} · {activeVariant?.label ?? config.label} · {colour.name}
            </p>
            <p className="font-display text-xl font-semibold text-charcoal">{formatPrice(price)}</p>
          </div>
          <a href={whatsappLink(whatsappMessage)} target="_blank" rel="nofollow noopener noreferrer" className="btn btn-primary px-5 py-3 text-sm">
            <WhatsAppIcon className="h-4 w-4" />
            Order now
          </a>
        </div>
      </div>
    </>
  );
}

function Section({
  step,
  title,
  value,
  children,
}: {
  step: number;
  title: string;
  value?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <p className="flex items-center gap-2.5 font-display text-xl font-semibold text-navy">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy font-body text-xs font-semibold text-linen">
            {step}
          </span>
          {title}
        </p>
        {value && <span className="font-body text-sm text-charcoal/55">{value}</span>}
      </div>
      {children}
    </div>
  );
}
