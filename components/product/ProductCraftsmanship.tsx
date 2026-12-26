import Icon from "@/components/Icon";
import type { Product } from "@/lib/types";
import { DELIVERY_PLACEMENT, DELIVERY_PROMISE } from "@/lib/site";
import { ProductMaterialsList } from "./ProductSpecDetails";

export default function ProductCraftsmanship({
  productName,
  product,
}: {
  productName: string;
  product?: Pick<Product, "materials" | "construction">;
}) {
  const hasSpecs = Boolean(product && (product.materials || product.construction));
  return (
    <div className="mt-8 space-y-4 font-body">
      {hasSpecs && product && (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-charcoal">
            <Icon name="check" className="h-4 w-4 text-forest" />
            {productName} materials &amp; construction
          </h3>
          <div className="mt-3">
            <ProductMaterialsList product={product} />
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-charcoal/10 bg-white p-5">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-charcoal">
          <Icon name="truck" className="h-4 w-4 text-forest" />
          Delivery
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
          Free mainland UK delivery. {DELIVERY_PROMISE}. {DELIVERY_PLACEMENT} Please check your doorways and hallway
          before ordering, and message us on WhatsApp if you are unsure about access. You pay cash on delivery.
        </p>
      </div>
    </div>
  );
}
