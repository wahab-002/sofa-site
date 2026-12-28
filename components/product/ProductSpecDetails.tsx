import type { Product, ProductDimensions, ProductVariant } from "@/lib/types";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/site";

const CONSTRUCTION_LABELS: { key: "frame" | "springs" | "foam" | "removableCovers"; label: string }[] = [
  { key: "frame", label: "Frame" },
  { key: "springs", label: "Springs" },
  { key: "foam", label: "Cushion foam" },
  { key: "removableCovers", label: "Removable covers" },
];

const DIMENSION_LABELS: { key: keyof ProductDimensions; label: string }[] = [
  { key: "width", label: "Width / Length" },
  { key: "depth", label: "Depth" },
  { key: "height", label: "Height" },
  { key: "seatHeight", label: "Seat height" },
  { key: "seatDepth", label: "Seat depth" },
  { key: "backRest", label: "Back rest" },
  { key: "armHeight", label: "Arm height" },
  { key: "notes", label: "Other" },
  { key: "boxSize", label: "Box size" },
];

const filled = (v: string | null | undefined): v is string => typeof v === "string" && v.trim() !== "";

function WhatsAppLink({ productName }: { productName?: string }) {
  const message = productName
    ? `Hi, could you send me the exact dimensions of the ${productName}?`
    : "Hi, could you send me the exact dimensions of a sofa?";
  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-coral-deep underline decoration-coral/40 underline-offset-2 hover:text-coral"
    >
      WhatsApp {WHATSAPP_DISPLAY}
    </a>
  );
}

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
        <div key={r.label} className="flex justify-between gap-3 border-b border-stone pb-1.5">
          <dt className="text-charcoal/55">{r.label}</dt>
          <dd className="text-right font-medium text-charcoal">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Dimensions table (model-level + each combination). Only filled rows and columns are shown,
 * so optional columns (seat height, seat depth, back rest, arm height, other) appear only when
 * the model has values for them. When nothing is confirmed yet, shows a WhatsApp invitation.
 * When some configurations have no confirmed figures, adds a short WhatsApp footnote.
 */
export function ProductDimensionsTable({
  product,
  variants,
}: {
  product: Pick<Product, "dimensions" | "name">;
  variants: Pick<ProductVariant, "id" | "label" | "dimensions">[];
}) {
  const rows = [
    ...(product.dimensions ? [{ id: "model", label: "All sizes", dims: product.dimensions }] : []),
    ...variants.filter((v) => v.dimensions).map((v) => ({ id: v.id, label: v.label, dims: v.dimensions! })),
  ].filter((r) => DIMENSION_LABELS.some(({ key }) => filled(r.dims[key])));

  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-stone bg-ivory px-4 py-4 sm:px-5">
        <p className="font-body text-sm leading-relaxed text-charcoal/75">
          Exact dimensions for the {product.name} are confirmed by our team. Message us on{" "}
          <WhatsAppLink productName={product.name} /> and we will send you the measurements for the size and
          configuration you are interested in.
        </p>
      </div>
    );
  }

  const cols = DIMENSION_LABELS.filter(({ key }) => rows.some((r) => filled(r.dims[key])));
  const hasUnlisted = variants.some(
    (v) => !v.dimensions || !DIMENSION_LABELS.some(({ key }) => filled(v.dimensions![key])),
  );
  const isUShape = rows.some((r) => /u-shape/i.test(r.label));

  return (
    <div>
      <div className="overflow-x-auto rounded-md border border-stone">
        <table className="w-full min-w-[480px] border-collapse text-left font-body text-sm">
          <caption className="sr-only">{product.name} dimensions in centimetres</caption>
          <thead>
            <tr className="bg-navy text-white">
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                Size
              </th>
              {cols.map((c) => (
                <th key={c.key} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                  {c.key === "width" && isUShape ? "Overall length" : c.key === "depth" && isUShape ? "Overall depth" : c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className={`border-t border-stone ${i % 2 === 0 ? "bg-white" : "bg-ivory"}`}>
                <th scope="row" className="whitespace-nowrap px-4 py-3 text-left font-semibold text-navy">
                  {r.label}
                </th>
                {cols.map((c) => (
                  <td
                    key={c.key}
                    className={`px-4 py-3 text-charcoal/80 ${c.key === "notes" ? "min-w-[180px]" : "whitespace-nowrap"}`}
                  >
                    {filled(r.dims[c.key]) ? r.dims[c.key] : <span className="text-charcoal/35">–</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-body text-xs leading-relaxed text-charcoal/60">
        All measurements are in centimetres (cm).
        {hasUnlisted && (
          <>
            {" "}
            For exact measurements of any piece or configuration not listed here, message us on{" "}
            <WhatsAppLink productName={product.name} />.
          </>
        )}
      </p>
    </div>
  );
}
