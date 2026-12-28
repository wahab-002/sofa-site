export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getAllProducts } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import DesignTiles from "@/components/home/DesignTiles";
import HeroShowcase from "@/components/home/HeroShowcase";
import HowToOrder from "@/components/HowToOrder";
import Faq from "@/components/Faq";
import Icon, { WhatsAppIcon } from "@/components/Icon";
import { DELIVERY_PLACEMENT, DELIVERY_PROMISE, colourCategories, designCategories, formatPrice, sizeCategories, trustPoints, whatsappLink } from "@/lib/site";
import { getAllGuides } from "@/lib/guides";
import { HERO_SLIDES } from "@/lib/heroShowcase";

export async function generateMetadata(): Promise<Metadata> {
  const count = (await getAllProducts()).length;
  return {
    title: "The Sofa Hub | Quality UK Sofas at Honest Prices — Free Delivery",
    description: `Shop ${count} sofa collections at The Sofa Hub. Corner sofas, 3+2 sets, chesterfields and more. Honest UK prices, free delivery, cash on delivery. Order on WhatsApp today.`,
  };
}

const reasons = [
  {
    icon: "tag",
    title: "Low prices. Always.",
    desc: "We sell on volume, not margin. You get a quality sofa without paying for a showroom.",
  },
  {
    icon: "home",
    title: "Sizes for real homes",
    desc: "From armchairs and 2 seaters to corner and U-shape sofas, in layouts for every kind of living room.",
  },
  {
    icon: "shield",
    title: "Zero risk ordering",
    desc: "No deposit and nothing to pay online. You only pay when your sofa is at your door.",
  },
  {
    icon: "chat",
    title: "Real people, real answers",
    desc: "A real person confirms every order. Message us on WhatsApp and talk to the team directly.",
  },
];

export default async function HomePage() {
  const products = await getAllProducts();
  const fromPrice = products.length ? Math.min(...products.map((p) => p.from_price)) : null;
  // Carousel prices come from the same database rows as the product pages (no hardcoded prices).
  const heroItems = HERO_SLIDES.map((slide) => ({
    ...slide,
    price: products.find((p) => p.slug === slide.productSlug)?.variant_prices?.[slide.variantLabel] ?? null,
  }));
  // "featured" keeps controlling homepage order; the best-seller title/badge needs isBestSeller === true.
  const markedBestSellers = products.filter((p) => p.isBestSeller === true);
  const hasBestSellers = markedBestSellers.length > 0;
  const bestSellers = (hasBestSellers ? markedBestSellers : products).slice(0, 8);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-stone bg-ivory">
      <div className="container-site grid items-center gap-10 pb-14 pt-10 md:pt-16 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:pb-20">
        <div className="animate-fade-up">
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-10 bg-coral" aria-hidden="true" />
            Free UK delivery on every order
          </p>
          <h1 className="mt-6 font-display text-[3.4rem] font-medium leading-[0.95] text-navy sm:text-7xl xl:text-[5.75rem]">
            Quality sofas.
            <br />
            <em className="font-semibold italic text-coral">Honest</em> prices.
          </h1>
          <p className="mt-7 max-w-lg font-body text-[17px] leading-relaxed text-graphite/75">
            {products.length} collections and 10 colours
            {fromPrice !== null && (
              <>
                , from just <span className="font-semibold text-navy">{formatPrice(fromPrice)}</span>
              </>
            )}
            . No deposit. Order on WhatsApp and pay cash on delivery.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/shop/all" className="btn btn-primary btn-lg">
              Shop all sofas
              <Icon name="arrow" className="h-5 w-5" />
            </Link>
            <a href={whatsappLink("Hi, I'm looking for a sofa. Can you help?")} target="_blank" rel="nofollow noopener noreferrer" className="btn btn-secondary btn-lg">
              <WhatsAppIcon className="h-5 w-5 text-whatsapp" />
              Ask us anything
            </a>
          </div>
          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-stone pt-6 font-body text-sm text-graphite/75">
            {["No deposit needed", "Cash on delivery", DELIVERY_PROMISE].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Icon name="check" className="h-4 w-4 text-coral" strokeWidth={2.4} />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="animate-fade-up [animation-delay:120ms]">
          <HeroShowcase items={heroItems} />
        </div>
      </div>
      </section>

      {/* Trust bar */}
      <section className="border-b border-stone bg-white">
        <div className="container-site grid grid-cols-2 divide-stone md:grid-cols-4 md:divide-x">
          {trustPoints.map((t) => (
            <div key={t.title} className="flex items-center gap-3.5 py-6 md:justify-center md:px-4">
              <Icon name={t.icon} className="h-6 w-6 flex-shrink-0 text-coral" />
              <div>
                <p className="font-body text-sm font-semibold text-navy">{t.title}</p>
                <p className="font-body text-xs text-graphite/60">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by design */}
      <section className="container-site py-20 md:py-24">
        <SectionHeading eyebrow="Featured collections" title="Shop by design" href="/shop/all" linkLabel="View all sofas" />
        <DesignTiles />
      </section>

      {/* Best sellers */}
      <section className="container-site pb-20">
        <SectionHeading
          eyebrow={hasBestSellers ? "Most loved" : "Our range"}
          title={hasBestSellers ? "Our best sellers" : "Featured sofas"}
          subtitle="Hover the swatches to see each sofa in a different colour."
          href="/shop/all"
          linkLabel={`View all ${products.length}`}
        />
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {bestSellers.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/shop/all" className="btn btn-secondary btn-lg">
            Browse all {products.length} sofas
            <Icon name="arrow" className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Promotion */}
      <section className="container-site pb-20 md:pb-24">
        <div className="grid overflow-hidden rounded-[4px] bg-blush md:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col justify-center p-8 sm:p-10 md:p-14">
            <p className="eyebrow">The Sofa Hub promise</p>
            <h2 className="mt-3 font-display text-[2.4rem] font-medium leading-[1.02] text-navy md:text-[3.25rem]">
              Nothing to pay until your sofa is <em className="italic text-coral-deep">home</em>.
            </h2>
            <p className="mt-5 max-w-md font-body text-[15px] leading-relaxed text-graphite/80">
              No deposit and no card details online. {DELIVERY_PLACEMENT} Then you pay cash on delivery.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/shop/3-2-sofa-sets" className="btn btn-primary btn-lg">
                Shop 3+2 sofa sets
              </Link>
              <Link href="/delivery" className="link-arrow">
                How delivery works <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[260px] md:min-h-[420px]">
            <Image
              src={`${(designCategories.find((d) => d.slug === "3-2-sofa-sets") ?? designCategories[0]).image}?v=12`}
              alt="A 3+2 sofa set from The Sofa Hub"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* How to order */}
      <section className="bg-navy py-20 text-white md:py-24">
        <div className="container-site">
          <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end">
            <div>
              <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">Simple as 1, 2, 3</p>
              <h2 className="mt-3 font-display text-4xl font-medium leading-[1.02] md:text-[3.5rem]">No checkout. No card. No stress.</h2>
            </div>
            <p className="font-body text-lg leading-relaxed text-linen/70 md:text-right">
              Ordering a sofa should take minutes, not an afternoon. Here&apos;s how it works.
            </p>
          </div>
          <HowToOrder />
        </div>
      </section>

      {/* Shop by size & colour */}
      <section className="container-site grid gap-5 py-20 lg:grid-cols-2">
        <div className="rounded-[4px] border border-stone bg-white p-6 md:p-10">
          <p className="eyebrow">Measure up</p>
          <h2 className="mt-2 font-display text-4xl font-medium text-navy">Shop by size</h2>
          <div className="mt-8 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {sizeCategories.map((s) => (
              <Link
                key={s.slug}
                href={`/shop/size/${s.slug}`}
                className="group flex flex-col items-center rounded-[3px] border border-stone bg-ivory px-1 py-5 text-center text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
              >
                <span className="font-display text-[2.6rem] font-semibold leading-none">{s.seats}</span>
                <span className="mt-1 font-body text-xs text-graphite/60 group-hover:text-white/70">
                  {s.slug === "armchair" ? "armchair" : "seater"}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-5 font-body text-sm text-charcoal/55">
            Not sure what fits? Send us your room measurements on WhatsApp and we&apos;ll suggest a size.
          </p>
        </div>

        <div className="rounded-[4px] border border-stone bg-white p-6 md:p-10">
          <p className="eyebrow">10 colours available</p>
          <h2 className="mt-2 font-display text-4xl font-medium text-navy">Shop by colour</h2>
          <div className="mt-8 grid grid-cols-5 gap-2">
            {colourCategories.map((c) => (
              <Link key={c.slug} href={`/shop/colour/${c.slug}`} className="group flex flex-col items-center gap-3 text-center">
                <span className="relative block aspect-square w-full max-w-[84px] overflow-hidden rounded-full ring-1 ring-stone transition-transform duration-300 group-hover:scale-105">
                  <span className="absolute inset-0 flex">
                    {c.hexes.map((h) => (
                      <span key={h} className="h-full flex-1" style={{ backgroundColor: h }} />
                    ))}
                  </span>
                                  </span>
                <span className="font-body text-sm font-medium text-charcoal">{c.label}</span>
              </Link>
            ))}
          </div>
          <p className="mt-5 font-body text-sm text-charcoal/55">
            Colour options vary by sofa. Each product page shows the colours available for that model.
          </p>
        </div>
      </section>

      {/* Why us */}
      <section className="container-site pb-20">
        <SectionHeading eyebrow="Why The Sofa Hub" title="Showroom quality, without the showroom price" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r) => (
            <div key={r.title} className="border-t-2 border-coral bg-white p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-[3px] bg-blush text-coral-deep">
                <Icon name={r.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-6 font-display text-2xl font-semibold text-navy">{r.title}</h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-charcoal/60">{r.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Buying Guides */}
      <section className="container-site pb-20">
        <SectionHeading
          eyebrow="Expert Advice"
          title="Sofa Buying & Style Guides"
          subtitle="Tips on sizing, cushion styles and choosing the right sofa for your home."
          href="/guides"
          linkLabel="View all guides"
        />
        <div className="grid gap-6 md:grid-cols-3">
          {getAllGuides().slice(0, 3).map((g) => (
            <article
              key={g.slug}
              className="group flex flex-col rounded-[4px] border border-stone bg-white p-7 transition-colors hover:border-navy/30"
            >
              <span className="eyebrow">{g.category}</span>
              <h3 className="mt-3 font-display text-2xl font-semibold leading-tight text-navy transition-colors group-hover:text-coral-deep">
                <Link href={`/guides/${g.slug}`}>{g.title}</Link>
              </h3>
              <p className="mb-5 mt-2 line-clamp-2 font-body text-sm leading-relaxed text-graphite/70">
                {g.description}
              </p>
              <div className="mt-auto pt-5 border-t border-stone flex items-center justify-between font-body text-xs text-charcoal/50">
                <span>{g.readingTime}</span>
                <Link href={`/guides/${g.slug}`} className="font-semibold text-navy hover:text-coral-deep">
                  Read →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container-site grid gap-10 pb-20 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="eyebrow">Good to know</p>
          <h2 className="section-title mt-2">Questions, answered</h2>
          <p className="mt-4 max-w-sm font-body text-charcoal/60">
            Can&apos;t find what you&apos;re looking for? We&apos;re one message away.
          </p>
          <a href={whatsappLink("Hi, I have a question.")} target="_blank" rel="nofollow noopener noreferrer" className="btn btn-secondary btn-md mt-6">
            <WhatsAppIcon className="h-4 w-4 text-whatsapp" />
            Message us
          </a>
        </div>
        <Faq />
      </section>

      {/* CTA */}
      <section className="container-site">
        <div className="relative overflow-hidden rounded-[4px] bg-navy px-6 py-16 text-center text-white md:px-16 md:py-24">
          <div className="relative">
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">Order in minutes</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-4xl font-medium md:text-6xl">Your new sofa is a message away</h2>
            <p className="mx-auto mt-5 max-w-lg font-body text-lg text-white/70">
              Free UK delivery, no deposit, and cash on delivery. Pick a sofa and we&apos;ll handle the rest.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/shop/all" className="btn btn-primary btn-lg">
                Shop all sofas
              </Link>
              <a href={whatsappLink("Hi, I'd like to order a sofa.")} target="_blank" rel="nofollow noopener noreferrer" className="btn btn-outline-light btn-lg">
                <WhatsAppIcon className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-stone pb-6 md:mb-12">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="section-title mt-3">{title}</h2>
        {subtitle && <p className="mt-3 font-body text-graphite/65">{subtitle}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="link-arrow">
          {linkLabel}
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
