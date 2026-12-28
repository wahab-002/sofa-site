import Link from "next/link";
import Image from "next/image";
import type { ProductSummary } from "@/lib/types";
import ProductGrid from "./ProductGrid";
import Breadcrumb from "./Breadcrumb";
import type { IllustrationSpec } from "./SofaIllustration";
import Icon, { WhatsAppIcon } from "./Icon";
import { DELIVERY_PLACEMENT, DELIVERY_PROMISE, colourCategories, designCategories, sizeCategories, whatsappLink } from "@/lib/site";

type Props = {
  title: string;
  description: string;
  products: ProductSummary[];
  crumb: string;
  activeHref: string;
  illustration?: { spec: IllustrationSpec; colour: string };
  swatch?: string[];
};

export default function CollectionPage({ title, description, products, crumb, activeHref, illustration, swatch }: Props) {
  const fromPrice = products.length ? Math.min(...products.map((p) => p.from_price)) : null;
  // Collection hero photo for design pages (size/colour pages stay typographic).
  const heroImage = designCategories.find((d) => `/shop/${d.slug}` === activeHref)?.image ?? null;
  void illustration;

  const filters = [
    { label: "All", href: "/shop/all" },
    ...designCategories.map((d) => ({ label: d.label, href: `/shop/${d.slug}` })),
  ];

  return (
    <>
      <section className="container-site pt-6">
        <div className={`relative grid overflow-hidden rounded-[4px] border border-stone bg-white ${heroImage ? "md:grid-cols-[1.1fr_1fr]" : ""}`}>
          <div className="relative z-10 max-w-xl px-6 py-10 md:px-12 md:py-16">
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Sofas", href: "/shop/all" }, { label: crumb }]} />
            <div className="mt-5 flex items-center gap-4">
              {swatch && (
                <span className="flex h-12 w-12 flex-shrink-0 overflow-hidden rounded-full ring-2 ring-white">
                  {swatch.map((h) => (
                    <span key={h} className="h-full flex-1" style={{ backgroundColor: h }} />
                  ))}
                </span>
              )}
              <h1 className="font-display text-[2.75rem] font-medium leading-[1] text-navy md:text-[4rem]">{title}</h1>
            </div>
            <p className="mt-5 font-body text-[17px] leading-relaxed text-graphite/75">{description}</p>
            {fromPrice !== null && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-[3px] bg-blush px-4 py-2 font-body text-sm text-graphite/80">
                <Icon name="tag" className="h-4 w-4 text-clay" />
                {products.length} {title.toLowerCase().includes("armchair") ? "armchairs" : "sofas"} from{" "}
                <span className="font-semibold text-coral-deep">£{fromPrice.toLocaleString("en-GB")}</span>
              </p>
            )}
          </div>
          {heroImage && (
            <div className="relative hidden min-h-[300px] md:block">
              <Image src={`${heroImage}?v=12`} alt={title} fill priority sizes="(max-width: 1320px) 45vw, 600px" className="object-cover" />
            </div>
          )}
        </div>
      </section>

      <section className="container-site mt-8">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1.5 md:mx-0 md:flex-wrap md:p-1.5">
          {filters.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className={`flex-shrink-0 rounded-[3px] px-4 py-2 font-body text-sm ring-1 transition-colors ${
                f.href === activeHref
                  ? "bg-navy text-white ring-navy"
                  : "bg-white text-charcoal/75 ring-stone hover:ring-charcoal/30"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="container-site mt-8">
        {products.length === 0 ? (
          <div className="rounded-[4px] bg-white p-12 text-center ring-1 ring-stone">
            <p className="font-display text-2xl font-semibold text-charcoal">Nothing here just yet</p>
            <p className="mt-2 font-body text-charcoal/60">New sofas are on the way. Browse the full range in the meantime.</p>
            <Link href="/shop/all" className="btn btn-primary btn-md mt-6">
              Shop all sofas
            </Link>
          </div>
        ) : (
          <ProductGrid
            products={products}
            itemLabel={title.toLowerCase().includes("armchair") ? "armchair" : "sofa"}
          />
        )}
      </section>

      <section className="container-site mt-16">
        <div className="grid overflow-hidden rounded-[6px] border border-stone bg-white md:grid-cols-2">
          <div className="p-6 md:p-10">
            <p className="eyebrow">Shop by size</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-navy md:text-3xl">Find the right fit</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {sizeCategories.map((s) => {
                const href = `/shop/size/${s.slug}`;
                return (
                  <Link
                    key={s.slug}
                    href={href}
                    className={`flex items-center gap-2 rounded-[3px] border px-4 py-2 font-body text-sm transition-colors ${
                      href === activeHref
                        ? "border-navy bg-navy text-white"
                        : "border-stone bg-white text-navy hover:border-coral hover:text-coral-deep"
                    }`}
                  >
                    {s.label}
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="border-t border-stone p-6 md:border-l md:border-t-0 md:p-10">
            <p className="eyebrow">Shop by colour</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-navy md:text-3xl">Match your room</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {colourCategories.map((c) => {
                const href = `/shop/colour/${c.slug}`;
                return (
                  <Link
                    key={c.slug}
                    href={href}
                    className={`flex items-center gap-2 rounded-[3px] border px-4 py-2 font-body text-sm transition-colors ${
                      href === activeHref
                        ? "border-navy bg-navy text-white"
                        : "border-stone bg-white text-navy hover:border-coral hover:text-coral-deep"
                    }`}
                  >
                    <span className="h-4 w-4 flex-shrink-0 rounded-full ring-1 ring-charcoal/15" style={{ backgroundColor: c.hex }} />
                    {c.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Buying Advice & FAQ Accordion for Category SEO */}
      <section className="container-site mt-14 mb-8">
        <div className="rounded-[4px] border border-stone bg-white p-6 md:p-10">
          <span className="eyebrow">Shopping Advice</span>
          <h2 className="mt-2 font-display text-2xl font-bold text-charcoal md:text-3xl">
            Ordering Your {title} with Confidence
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3 font-body text-sm text-charcoal/75">
            <div className="rounded-2xl bg-ivory p-5">
              <h3 className="font-display text-base font-semibold text-charcoal flex items-center gap-2">
                <Icon name="truck" className="h-4 w-4 text-forest" />
                Free UK Delivery
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/65">
                Every {title.toLowerCase()} order includes free mainland UK delivery with no hidden courier fees. {DELIVERY_PROMISE}. {DELIVERY_PLACEMENT}
              </p>
            </div>
            <div className="rounded-2xl bg-ivory p-5">
              <h3 className="font-display text-base font-semibold text-charcoal flex items-center gap-2">
                <Icon name="cash" className="h-4 w-4 text-forest" />
                100% Cash on Delivery
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/65">
                Zero deposit required when ordering online or on WhatsApp. You inspect the sofa upholstery, stitching, firmness, and dimensions in your home before handing over payment to our drivers.
              </p>
            </div>
            <div className="rounded-2xl bg-ivory p-5">
              <h3 className="font-display text-base font-semibold text-charcoal flex items-center gap-2">
                <Icon name="shield" className="h-4 w-4 text-forest" />
                14-Day Cancellation
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-charcoal/65">
                Changed your mind? You can cancel up to 14 days after the day you receive your sofa. Faulty items are covered by your rights under the Consumer Rights Act 2015.{" "}
                <Link href="/returns" className="font-medium text-forest hover:underline">
                  Returns details
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
