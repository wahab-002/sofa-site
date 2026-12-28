import Link from "next/link";
import Image from "next/image";
import type { ProductSummary } from "@/lib/types";
import ProductGrid from "./ProductGrid";
import Breadcrumb from "./Breadcrumb";
import type { IllustrationSpec } from "./SofaIllustration";
import Icon, { WhatsAppIcon } from "./Icon";
import { DELIVERY_PLACEMENT, DELIVERY_PROMISE, colourCategories, designCategories, sizeCategories, whatsappLink } from "@/lib/site";
import { collectionHeroImage } from "@/lib/collectionHero";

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
  // Hero photo: curated style photo on style pages, otherwise a matching live product photo from this collection.
  const hero = collectionHeroImage(activeHref, products);
  const heroSrc = hero.src.startsWith("/shop/design/") ? `${hero.src}?v=12` : hero.src;
  void illustration;

  const filters = [
    { label: "All", href: "/shop/all" },
    ...designCategories.map((d) => ({ label: d.label, href: `/shop/${d.slug}` })),
  ];

  return (
    <>
      <section className="container-site pt-4 md:pt-6">
        <div className="relative isolate flex min-h-[220px] overflow-hidden rounded-[24px] bg-navy ring-1 ring-navy/10 md:min-h-[300px] md:rounded-[28px]">
          {/* The same photo, enlarged and blurred, fills the whole card edge to edge behind the sharp photo. */}
          <Image
            src={heroSrc}
            alt=""
            aria-hidden="true"
            fill
            priority
            sizes="(max-width: 1320px) 100vw, 1240px"
            className="scale-125 object-cover object-center blur-2xl brightness-[0.8]"
          />

          {/* Sharp photo, shown whole (never cropped). Desktop: a 4:3 panel on the right, full card height,
              with its left edge feathered into the blurred backdrop. Mobile: full card width. */}
          <div className="absolute inset-0 md:left-auto md:aspect-[4/3]">
            <Image
              src={heroSrc}
              alt={hero.alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 420px"
              className="object-contain object-center md:object-right md:[mask-image:linear-gradient(to_right,transparent_0%,black_22%)]"
              style={hero.position ? { objectPosition: hero.position } : undefined}
            />
          </div>

          {/* Midnight Navy gradient from the text side keeps the white text readable. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_right,rgba(21,29,50,0.88)_0%,rgba(21,29,50,0.72)_38%,rgba(21,29,50,0.30)_58%,rgba(21,29,50,0)_76%)] md:bg-[linear-gradient(to_right,rgba(21,29,50,0.86)_0%,rgba(21,29,50,0.66)_32%,rgba(21,29,50,0.22)_50%,rgba(21,29,50,0)_64%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(21,29,50,0.45)_0%,rgba(21,29,50,0)_45%)] md:hidden"
          />

          <div className="relative z-10 flex w-[62%] flex-col justify-center px-5 py-6 sm:w-[58%] sm:px-8 md:w-[50%] md:px-12 md:py-9 [&_nav]:text-white/75 [&_nav_a:hover]:text-white [&_nav_li>span]:text-white/45 [&_nav_li>span:last-child]:text-white">
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Sofas", href: "/shop/all" }, { label: crumb }]} />
            <div className="mt-3 flex items-center gap-3 md:mt-4 md:gap-4">
              {swatch && (
                <span className="flex h-8 w-8 flex-shrink-0 overflow-hidden rounded-full ring-2 ring-white md:h-11 md:w-11">
                  {swatch.map((h) => (
                    <span key={h} className="h-full flex-1" style={{ backgroundColor: h }} />
                  ))}
                </span>
              )}
              <h1 className="font-display text-[2rem] font-medium leading-[1.02] text-white [text-shadow:0_1px_12px_rgba(14,20,38,0.35)] sm:text-[2.5rem] md:text-[3.25rem]">{title}</h1>
            </div>
            <p className="mt-3 max-w-md font-body text-[14px] leading-relaxed text-white/90 [text-shadow:0_1px_8px_rgba(14,20,38,0.35)] md:mt-4 md:text-[16px]">{description}</p>
            {fromPrice !== null && (
              <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 font-body text-[13px] text-navy shadow-soft ring-1 ring-white/60 md:mt-5 md:text-sm">
                <Icon name="tag" className="h-4 w-4 text-coral" />
                {products.length} {title.toLowerCase().includes("armchair") ? "armchairs" : "sofas"} from{" "}
                <span className="font-semibold text-coral-deep">£{fromPrice.toLocaleString("en-GB")}</span>
              </p>
            )}
          </div>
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
            <div className="mt-6 flex flex-wrap gap-1.5 xl:flex-nowrap">
              {sizeCategories.map((s) => {
                const href = `/shop/size/${s.slug}`;
                return (
                  <Link
                    key={s.slug}
                    href={href}
                    className={`flex items-center whitespace-nowrap rounded-[3px] border px-3 py-2 font-body text-[13px] xl:px-3.5 transition-colors ${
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

      {/* Buying Advice for Category SEO */}
      <section className="container-site mt-16 mb-8">
        <div className="rounded-[8px] border border-stone bg-platinum/60 px-5 py-10 sm:px-8 md:px-12 md:py-14">
          <div className="mb-8 md:mb-10">
            <p className="eyebrow">Shopping Advice</p>
            <h2 className="section-title mt-2">Ordering Your {title} with Confidence</h2>
          </div>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
            {[
              { icon: "truck", heading: "Free UK Delivery" },
              { icon: "cash", heading: "100% Cash on Delivery" },
              { icon: "shield", heading: "14-Day Cancellation" },
            ].map((card) => (
              <li
                key={card.heading}
                className="group relative overflow-hidden rounded-[6px] border border-stone bg-white p-7 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-navy/15 hover:shadow-lift md:p-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-coral transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-coral/20 bg-blush/60 text-coral transition-colors duration-300 ease-out group-hover:border-coral group-hover:bg-coral group-hover:text-white">
                  <Icon name={card.icon} className="h-[26px] w-[26px]" strokeWidth={1.7} />
                </span>
                <h3 className="mt-7 font-display text-[1.65rem] font-semibold leading-tight text-navy">{card.heading}</h3>
                <p className="mt-2 font-body text-sm leading-relaxed text-graphite/70">
                  {card.icon === "truck" && (
                    <>
                      Every {title.toLowerCase()} order includes free mainland UK delivery with no hidden courier fees. {DELIVERY_PROMISE}. {DELIVERY_PLACEMENT}
                    </>
                  )}
                  {card.icon === "cash" && (
                    <>
                      Zero deposit required when ordering online or on WhatsApp. You inspect the sofa upholstery, stitching, firmness, and dimensions in your home before handing over payment to our drivers.
                    </>
                  )}
                  {card.icon === "shield" && (
                    <>
                      Changed your mind? You can cancel up to 14 days after the day you receive your sofa. Faulty items are covered by your rights under the Consumer Rights Act 2015.{" "}
                      <Link href="/returns" className="font-medium text-coral-deep underline-offset-4 hover:underline">
                        Returns details
                      </Link>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
