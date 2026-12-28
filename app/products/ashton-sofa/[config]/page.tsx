import { DELIVERY_PROMISE } from "@/lib/site";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductBySlug, getRecommendations } from "@/lib/products";
import { ASHTON_ARMS, ASHTON_CONFIGS, ASHTON_DEFAULT_CONFIG, ashtonHref, getAshtonConfig } from "@/lib/ashton";
import CollectionConfigNav from "@/components/collection/CollectionConfigNav";
import IllustrationConfigurator from "@/components/collection/IllustrationConfigurator";
import Breadcrumb from "@/components/Breadcrumb";
import HowToOrder from "@/components/HowToOrder";
import Faq from "@/components/Faq";
import ProductCard from "@/components/ProductCard";
import ProductJsonLd from "@/components/ProductJsonLd";
import ServerProductDescription from "@/components/product/ServerProductDescription";
import Icon from "@/components/Icon";
import { CORNER_PHOTOS, MAIN_PHOTOS, mainPhotoFor } from "@/lib/cornerPhotos";
import { dbPhotoFor } from "@/lib/dbPhotos";

export const dynamic = "force-dynamic";

type Props = { params: { config: string } };

export function generateStaticParams() {
  return ASHTON_CONFIGS.map((c) => ({ config: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const config = getAshtonConfig(params.config) ?? getAshtonConfig(ASHTON_DEFAULT_CONFIG)!;
  const product = await getProductBySlug("ashton-sofa");
  if (!product) return {};
  const title = `${product.name} ${config.label} | The Sofa Hub`;
  const description = `${config.label} Ashton sofa. ${product.tagline} Free UK delivery and cash on delivery.`;
  return { title, description };
}

export default async function AshtonConfigPage({ params }: Props) {
  const config = getAshtonConfig(params.config);
  if (!config) return notFound();

  const [product, recommendations] = await Promise.all([
    getProductBySlug("ashton-sofa"),
    getRecommendations("ashton-sofa", 4),
  ]);
  if (!product) return notFound();

  const variant = product.variants.find((v) => v.label === config.variantLabel);
  const fromPrice = variant?.price_gbp ?? product.base_price;
  const details = [
    {
      title: "About this sofa",
      body: <p>{product.description}</p>,
      open: true,
    },
    {
      title: "Sizes & options",
      body: (
        <ul className="space-y-1.5">
          {product.variants.map((v) => (
            <li key={v.id} className="flex justify-between border-b border-stone pb-1.5">
              <span>{v.label}</span>
              <span className="font-medium text-charcoal">£{v.price_gbp.toLocaleString("en-GB")}</span>
            </li>
          ))}
          <li className="pt-2">
            Available in {product.colours.length} colour{product.colours.length === 1 ? "" : "s"}.
          </li>
        </ul>
      ),
    },
    {
      title: "Delivery & payment",
      body: (
        <p>
          Free UK delivery on every order. {DELIVERY_PROMISE}. There&apos;s no deposit and nothing to
          pay online. You pay cash on delivery when your sofa arrives.
        </p>
      ),
    },
    {
      title: "Care guide",
      body: (
        <p>
          Plump and rotate cushions regularly to keep their shape. Vacuum with a soft brush attachment and blot spills
          straight away with a clean, damp cloth. Keep out of direct sunlight where possible.
        </p>
      ),
    },
  ];

  return (
    <div className="pb-24 lg:pb-0">
      <ProductJsonLd
        product={product}
        path={ashtonHref(config.id)}
        fromPrice={fromPrice}
        image={
          dbPhotoFor(product.images, { variantLabel: config.variantLabel, colour: MAIN_PHOTOS["ashton-sofa"]?.defaultColour })?.src ??
          (config.id === "corner"
            ? CORNER_PHOTOS["ashton-sofa"]?.src
            : MAIN_PHOTOS["ashton-sofa"]?.configId === config.id
              ? mainPhotoFor(MAIN_PHOTOS["ashton-sofa"])?.src
              : null)
        }
      />
      <div className="container-site pb-6 pt-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "All Sofas", href: "/shop/all" },
            { label: product.name, href: "/products/ashton-sofa" },
            { label: config.label },
          ]}
        />
        <CollectionConfigNav
          configs={ASHTON_CONFIGS}
          active={config.id}
          basePath="/products/ashton-sofa"
          label="Ashton"
        />
      </div>

      <section className="container-site">
        <IllustrationConfigurator product={product} config={config} collectionLabel="Ashton Collection" arms={ASHTON_ARMS}>
          <div className="mt-8 divide-y divide-stone border-y border-stone">
            {details.map((d) => (
              <details key={d.title} className="group py-4" open={d.open}>
                <summary className="flex cursor-pointer items-center justify-between font-display text-lg font-semibold text-charcoal">
                  {d.title}
                  <Icon name="chevron" className="h-5 w-5 text-charcoal/50 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-3 font-body text-[15px] leading-relaxed text-charcoal/65">{d.body}</div>
              </details>
            ))}
          </div>
        </IllustrationConfigurator>
      </section>

      <ServerProductDescription product={product} configLabel={config.label} />

      <section className="container-site mt-20">
        <div className="rounded-[8px] border border-stone bg-platinum/60 px-5 py-10 sm:px-8 md:px-12 md:py-14">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
            <div>
              <p className="eyebrow">Ordering is easy</p>
              <h2 className="section-title mt-2">Three steps to your new sofa</h2>
            </div>
            <p className="max-w-sm font-body text-sm leading-relaxed text-graphite/70 md:text-right">
              No checkout and no card details. A real person confirms every order.
            </p>
          </div>
          <HowToOrder compact />
        </div>
      </section>

      {recommendations.length > 0 && (
        <section className="container-site mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Keep browsing</p>
              <h2 className="section-title mt-2">You may also like</h2>
            </div>
            <Link href="/shop/all" className="inline-flex items-center gap-1.5 font-body text-sm font-medium text-forest hover:underline">
              View all sofas <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {recommendations.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}

      <section className="container-site mt-20 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="eyebrow">Good to know</p>
          <h2 className="section-title mt-2">Questions, answered</h2>
        </div>
        <Faq />
      </section>
    </div>
  );
}
