import type { Product, ProductDimensions, ProductVariant } from "@/lib/types";

const CONSTRUCTION_LABELS: { key: "frame" | "springs" | "foam" | "removableCovers"; label: string }[] = [
  { key: "frame", label: "Frame" },
  { key: "springs", label: "Springs" },
  { key: "foam", label: "Cushion foam" },
  { key: "removableCovers", label: "Removable covers" },
];

const DIMENSION_LABELS: { key: keyof ProductDimensions; label: string }[] = [
  { key: "width", label: "Width" },
  { key: "depth", label: "Depth" },
  { key: "height", label: "Height" },
  { key: "seatHeight", label: "Seat height" },
  { key: "boxSize", label: "Box size" },
];

const filled = (v: string | null | undefined): v is string => typeof v === "string" && v.trim() !== "";

/** Material + construction rows. Renders nothing when every field is empty. */
export function ProductMaterialsList({ product }: { product: Pick<Product, "materials" | "construction"> }) {
  const rows: { label: string; value: string }[] = [];
  if (filled(product.materials)) rows.push({ label: "Material", value: product.materials });
  for (const { key, label } of CONSTRUCTION_LABELS) {
    const value = product.construction?.[key];
    if (filled(value)) rows.push({ label, value });
  }
  if (rows.length === 0) return null;
  return (
    <dl className="grid gap-x-6 gap-y-2 font-body text-sm sm:grid-cols-2">
      {rows.map((r) => (
        <div key={r.label} className="flex justify-between gap-3 border-b border-charcoal/5 pb-1.5">
          <dt className="text-charcoal/55">{r.label}</dt>
          <dd className="text-right font-medium text-charcoal">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Dimensions table (model-level + each combination). Only filled rows and columns are shown. */
export function ProductDimensionsTable({
  product,
  variants,
}: {
  product: Pick<Product, "dimensions">;
  variants: Pick<ProductVariant, "id" | "label" | "dimensions">[];
}) {
  const rows = [
    ...(product.dimensions ? [{ id: "model", label: "All sizes", dims: product.dimensions }] : []),
    ...variants.filter((v) => v.dimensions).map((v) => ({ id: v.id, label: v.label, dims: v.dimensions! })),
  ].filter((r) => DIMENSION_LABELS.some(({ key }) => filled(r.dims[key])));
  if (rows.length === 0) return null;
  const cols = DIMENSION_LABELS.filter(({ key }) => rows.some((r) => filled(r.dims[key])));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-left font-body text-sm">
        <thead>
          <tr className="border-b border-charcoal/10 text-charcoal/55">
            <th className="py-2 pr-4 font-medium">Size</th>
            {cols.map((c) => (
              <th key={c.key} className="py-2 pr-4 font-medium">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-charcoal/5">
              <td className="py-2 pr-4 font-medium text-charcoal">{r.label}</td>
              {cols.map((c) => (
                <td key={c.key} className="py-2 pr-4 text-charcoal/75">{filled(r.dims[c.key]) ? r.dims[c.key] : "–"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
