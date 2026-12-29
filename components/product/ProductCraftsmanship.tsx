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
        <div className="card card-line p-5">
          <h3 className="flex items-center gap-3 font-display text-base font-semibold text-charcoal">
            <span className="icon-chip"><Icon name="check" className="h-5 w-5" /></span>
            {productName} materials &amp; construction
          </h3>
          <div className="mt-3">
            <ProductMaterialsList product={product} />
          </div>
        </div>
      )}

      <div className="card card-line p-5">
        <h3 className="flex items-center gap-3 font-display text-base font-semibold text-charcoal">
          <span className="icon-chip"><Icon name="truck" className="h-5 w-5" /></span>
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
