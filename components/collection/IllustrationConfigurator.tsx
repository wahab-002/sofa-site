"use client";

import FavouriteButton from "@/components/shop/FavouriteButton";
import AddToBasket, { TrackRecentlyViewed } from "@/components/shop/AddToBasket";
import { defaultProductHref } from "@/lib/shopStorage";

import Image from "next/image";
import { useMemo, useState, type ReactNode } from "react";
import type { ProductWithDetails, ProductExtra } from "@/lib/types";
import type { ArmStyle, IllustrationSpec } from "@/components/SofaIllustration";
import type { SofaConfig, SofaConfigId } from "@/lib/sofaCollection";
import { SOFA_CONFIGS, sofaConfigArt } from "@/lib/sofaCollection";
import { formatPrice, whatsappLink } from "@/lib/site";
import ProductCraftsmanship from "../product/ProductCraftsmanship";
import WhatsAppButton from "@/components/WhatsAppButton";
import Icon, { WhatsAppIcon } from "@/components/Icon";
import SofaIllustration from "@/components/SofaIllustration";
import PhotoComingSoon from "@/components/product/PhotoComingSoon";
import { CORNER_PHOTOS, MAIN_PHOTOS, mainPhotoFor } from "@/lib/cornerPhotos";
import { dbColourPhotoFor, dbPhotoFor } from "@/lib/dbPhotos";

type Props = {
  product: ProductWithDetails;
  config: SofaConfig;
  collectionLabel: string;
  arms?: ArmStyle;
  children?: React.ReactNode;
};

function isLight(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

function configIdForVariant(label: string, fallback: SofaConfigId): SofaConfigId {
  return SOFA_CONFIGS.find((c) => c.variantLabel === label)?.id ?? fallback;
}

export default function IllustrationConfigurator({
  product,
  config,
  collectionLabel,
  arms = "square",
  children,
}: Props) {
  const variant =
    product.variants.find((v) => v.label === config.variantLabel) ?? product.variants[0] ?? null;

  const colourOptions = useMemo(
    () =>
      product.colours.map((c) => ({
        id: c.id,
        name: c.name,
        hex_code: c.hex_code,
      })),
    [product.colours],
  );

  const photoSet = MAIN_PHOTOS[product.slug];
  const [colour, setColour] = useState(
    // The model's photo default colour (Ashton: Grey) on every configuration, not only the 3+2 page.
    (photoSet ? colourOptions.find((c) => c.name === photoSet.defaultColour) : undefined) ??
    colourOptions.find((c) => c.name === "Navy") ??
      colourOptions.find((c) => c.name === "Dark Grey") ??
      colourOptions.find((c) => c.name === "Cream") ??
      colourOptions[0],
  );
  const [comboVariant, setComboVariant] = useState(variant);
  const [selectedExtras, setSelectedExtras] = useState<ProductExtra[]>([]);

  const activeVariant = config.mode === "set" ? comboVariant : variant;
  const basePrice = activeVariant?.price_gbp ?? product.base_price;
  const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price_gbp, 0);
  const price = basePrice + extrasTotal;
  const artConfigId: SofaConfigId =
    config.mode === "set" && activeVariant
      ? configIdForVariant(activeVariant.label, config.id)
      : config.id;
  const art: IllustrationSpec = sofaConfigArt(artConfigId, arms);
  // Corners never use a drawing: a real photo when we have one, otherwise the "Photo coming soon" note.
  const isCorner = artConfigId === "corner";
  const photoLabel = SOFA_CONFIGS.find((c) => c.id === artConfigId)?.variantLabel ?? config.variantLabel;
  // Live Supabase photo of this exact configuration + colour first (a Corner only ever uses rows labelled Corner).
  const livePhoto = dbPhotoFor(
    product.images,
    { variantLabel: photoLabel, colour: colour.name },
    `${product.name} ${photoLabel} in ${colour.name}`,
  );
  const cornerPhoto = isCorner ? livePhoto ?? CORNER_PHOTOS[product.slug] ?? null : null;
  // Real photos of this exact configuration, one per colour: the photo follows the chosen colour.
  const photoSetActive = photoSet && photoSet.configId === artConfigId ? photoSet : undefined;
  const bundledMainPhoto = photoSetActive ? mainPhotoFor(photoSetActive, colour.name) : null;
  const mainPhoto = isCorner ? null : livePhoto ?? bundledMainPhoto;
  const displayPhoto = cornerPhoto ?? mainPhoto;

  const setVariants = product.variants.filter((v) =>
    SOFA_CONFIGS.some((c) => c.variantLabel === v.label),
  );

  const toggleExtra = (extra: ProductExtra) => {
    setSelectedExtras((prev) =>
      prev.find((e) => e.id === extra.id) ? prev.filter((e) => e.id !== extra.id) : [...prev, extra],
    );
  };

  const whatsappMessage = [
    `Hi, I'd like to order the ${product.name}.`,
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
      <TrackRecentlyViewed item={{ slug: product.slug, name: product.name, image: displayPhoto?.src ?? null, price: price }} />
      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-ivory ring-1 ring-stone">
            {displayPhoto ? (
              <Image
                key={displayPhoto.src}
                src={displayPhoto.src}
                alt={displayPhoto.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            ) : isCorner ? (
              <div className="absolute inset-0">
                <PhotoComingSoon />
              </div>
            ) : (
            <div className="absolute inset-x-[6%] bottom-[18%] top-[16%] flex items-center lg:bottom-[12%] lg:top-[20%] lg:items-end">
              <SofaIllustration
                key={`${artConfigId}-${colour.hex_code}`}
                spec={art}
                colour={colour.hex_code}
                className="h-full w-full"
                title={`${product.name} ${activeVariant?.label ?? config.label} in ${colour.name}`}
                minCanvas={360}
              />
            </div>
            )}
            {bundledMainPhoto && displayPhoto === bundledMainPhoto && (
              <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 font-body text-xs font-medium text-charcoal/70 backdrop-blur">
                Footstool sold separately
              </span>
            )}
          </div>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-1.5">
            {colourOptions.map((c) => {
              const active = colour.id === c.id;
              const swatchPhoto =
                dbColourPhotoFor(product.images, { variantLabel: photoLabel, colour: c.name }) ??
                (photoSetActive ? mainPhotoFor(photoSetActive, c.name) : null);
              return (
                <button
                  key={c.id}
                  onClick={() => setColour(c)}
                  aria-label={`Show ${c.name}`}
                  className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-ivory ring-2 transition ${
                    active ? "ring-charcoal" : "ring-transparent opacity-80 hover:opacity-100"
                  }`}
                >
                  {swatchPhoto ? (
                    <Image src={swatchPhoto.src} alt="" fill sizes="64px" className="object-cover" />
                  ) : isCorner ? (
                    <span className="absolute inset-3 rounded-full ring-1 ring-charcoal/15" style={{ backgroundColor: c.hex_code }} />
                  ) : (
                  <span className="absolute inset-x-1 bottom-1 top-2 flex items-end">
                    <SofaIllustration
                      spec={art}
                      colour={c.hex_code}
                      className="h-full w-full"
                      title={c.name}
                      minCanvas={240}
                    />
                  </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <p className="eyebrow">{collectionLabel}</p>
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
              image: displayPhoto?.src ?? null,
              price: price,
              tagline: product.tagline,
            }}
          />
          </div>
          <p className="mt-2 font-body text-lg text-charcoal/60">
            {config.label} · {product.tagline}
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
                  const active = colour.id === c.id;
                  return (
                    <button
                      key={c.id}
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
              <p className="mt-2 font-body text-sm text-charcoal/55">Selected: {colour.name}</p>
            </Section>

            {product.extras.length > 0 && (
              <Section step={++step} title="Complete the look" value="Optional">
                <div className="space-y-2">
                  {product.extras.map((e) => {
                    const isSelected = !!selectedExtras.find((s) => s.id === e.id);
                    // Add-on photo: a product_images row labelled with the add-on's name (e.g. "Matching Footstool")
                    // in the chosen colour, else the extra's own image_url. No photo = text-only row as before.
                    const extraPhoto =
                      dbPhotoFor(product.images, { variantLabel: e.name, colour: colour.name }) ??
                      (e.image_url ? { src: e.image_url } : null);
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
                          {extraPhoto && (
                            <ExtraThumb key={extraPhoto.src} src={extraPhoto.src} alt={`${e.name} in ${colour.name}`} />
                          )}
                          <span className="font-body text-sm font-medium text-charcoal">{e.name}</span>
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
                  {activeVariant?.label ?? config.label}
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
                image: displayPhoto?.src ?? null,
                size: activeVariant?.label ?? config.label,
                style: null,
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

          <ProductCraftsmanship productName={product.name} product={product} />

          {children}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-body text-xs text-charcoal/55">
              {activeVariant?.label ?? config.label} · {colour.name}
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

/** Small add-on thumbnail; hides itself if the image fails to load, so no broken-image icon shows. */
function ExtraThumb({ src, alt }: { src: string; alt: string }): ReactNode {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <span className="relative block h-14 w-[4.5rem] flex-shrink-0 overflow-hidden rounded-xl bg-sand ring-1 ring-stone">
      <Image src={src} alt={alt} fill sizes="72px" className="object-cover" onError={() => setFailed(true)} />
    </span>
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
