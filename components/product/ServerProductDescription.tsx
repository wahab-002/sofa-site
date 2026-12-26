// components/product/ServerProductDescription.tsx
// Server-rendered product copy for crawlers & buyers. Only states facts we hold in product data;
// optional materials / construction / dimensions render only when filled in (lib/productSpecs.ts).
import Icon from "@/components/Icon";
import type { ProductWithDetails } from "@/lib/types";
import { DELIVERY_PLACEMENT, DELIVERY_PROMISE } from "@/lib/site";
import { ProductDimensionsTable, ProductMaterialsList } from "./ProductSpecDetails";

type Props = {
  product: ProductWithDetails;
  configLabel?: string;
};

export default function ServerProductDescription({ product, configLabel }: Props) {
  const name = configLabel ? `${product.name} (${configLabel})` : product.name;
  const hasMaterials = Boolean(product.materials || product.construction);
  const hasDims =
    Boolean(product.dimensions) || product.variants.some((v) => Boolean(v.dimensions));

  return (
    <section className="container-site mt-14 border-t border-charcoal/10 pt-12">
      <div className="mx-auto max-w-4xl space-y-10">
        <div>
          <span className="eyebrow text-forest">Product Details</span>
          <h2 className="mt-2 font-display text-2xl font-bold text-charcoal sm:text-3xl">
            Everything You Need to Know About the {name}
          </h2>
          <p className="mt-4 font-body text-base leading-relaxed text-charcoal/75">{product.description}</p>
        </div>

        {hasMaterials && (
          <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-soft">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-charcoal">
              <Icon name="check" className="h-5 w-5 text-forest" />
              Materials &amp; Construction
            </h3>
            <div className="mt-4">
              <ProductMaterialsList product={product} />
            </div>
          </div>
        )}

        {hasDims && (
          <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-soft">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-charcoal">
              <Icon name="home" className="h-5 w-5 text-forest" />
              Dimensions
            </h3>
            <div className="mt-4">
              <ProductDimensionsTable product={product} variants={product.variants} />
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-soft">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-charcoal">
              <Icon name="truck" className="h-5 w-5 text-forest" />
              Delivery &amp; Room Access
            </h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-charcoal/70">
              Free mainland UK delivery. {DELIVERY_PROMISE}. {DELIVERY_PLACEMENT} Please measure your doorways and
              hallways before ordering, or send us photos on WhatsApp if you are unsure about access.
            </p>
          </div>

          <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-soft">
            <h3 className="flex items-center gap-2.5 font-display text-lg font-semibold text-charcoal">
              <Icon name="cash" className="h-5 w-5 text-forest" />
              100% Cash on Delivery — £0 Deposit
            </h3>
            <p className="mt-3 font-body text-sm leading-relaxed text-charcoal/70">
              We never take upfront deposits online. You place your order on WhatsApp, a real person confirms it, and
              you pay when your sofa arrives and you have checked it.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-sand/60 p-6 md:p-8">
          <h3 className="font-display text-xl font-semibold text-charcoal">Care tips</h3>
          <p className="mt-3 font-body text-sm leading-relaxed text-charcoal/70">
            To keep your {product.name} looking its best, plump and rotate cushions regularly and lightly vacuum with a
            soft brush attachment. Blot spills straight away with a clean, damp cloth without rubbing, and avoid
            abrasive household cleaners. Follow any care label supplied with your sofa.
          </p>
        </div>
      </div>
    </section>
  );
}
