"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ProductSummary } from "@/lib/types";
import Icon from "./Icon";
import ProductCard from "./ProductCard";

type Cols = 1 | 2 | 3 | 4 | 5 | 6;
const COL_OPTIONS: Cols[] = [1, 2, 3, 4, 5, 6];

/** Grid classes per chosen density. Phones cap at 2 and tablets at 4 columns. null = the original responsive grid. */
const GRID: Record<Cols | "default", string> = {
  default: "grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3 xl:grid-cols-4",
  1: "mx-auto max-w-5xl grid-cols-1 gap-4 md:gap-6",
  2: "grid-cols-2 gap-3 md:gap-5 lg:gap-6",
  3: "grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5",
  4: "grid-cols-2 gap-3 sm:grid-cols-4 md:gap-5",
  5: "grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-5",
  6: "grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-6",
};

// Literal class names per breakpoint tier (base, sm, lg, xl) so Tailwind keeps them.
const ON = ["text-navy", "sm:text-navy", "lg:text-navy", "xl:text-navy"];
const OFF = ["text-graphite/35", "sm:text-graphite/35", "lg:text-graphite/35", "xl:text-graphite/35"];
// Hover per tier: coral where the button is inactive, navy where it is the selected one. Important so the
// responsive colour classes (emitted later in the stylesheet) can't override the hover colour.
const HOVER_ON = ["hover:!text-navy", "sm:hover:!text-navy", "lg:hover:!text-navy", "xl:hover:!text-navy"];
const HOVER_OFF = ["hover:!text-coral", "sm:hover:!text-coral", "lg:hover:!text-coral", "xl:hover:!text-coral"];
const VISIBLE: Record<Cols, string> = {
  1: "inline-flex",
  2: "inline-flex",
  3: "hidden sm:inline-flex",
  4: "hidden sm:inline-flex",
  5: "hidden lg:inline-flex",
  6: "hidden lg:inline-flex",
};

/** Columns actually shown at each tier (base, sm, lg, xl) for a choice. */
function effective(choice: Cols | null): number[] {
  if (choice === null) return [2, 2, 3, 4];
  return [choice === 1 ? 1 : 2, Math.min(choice, 4), choice, choice];
}

function ColumnsIcon({ n }: { n: number }) {
  const inner = 16;
  const gap = 1.4;
  const w = (inner - gap * (n - 1)) / n;
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={4 + i * (w + gap)} y="4" width={w} height="16" rx="0.6" fill="currentColor" />
      ))}
    </svg>
  );
}

function ColumnSwitcher({ choice, onChange }: { choice: Cols | null; onChange: (c: Cols) => void }) {
  const tiers = effective(choice);
  return (
    <div role="group" aria-label="Sofas per row" className="flex items-center justify-center gap-1">
      {COL_OPTIONS.map((n) => {
        const activeAt = tiers.map((t) => t === n);
        const tone = activeAt.map((on, i) => (on ? ON[i] : OFF[i])).join(" ");
        const hover = activeAt.map((on, i) => (on ? HOVER_ON[i] : HOVER_OFF[i])).join(" ");
        const label = `${n} ${n === 1 ? "sofa" : "sofas"} per row`;
        return (
          <button
            key={n}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={choice === null ? n === 4 : choice === n}
            onClick={() => onChange(n)}
            className={`${VISIBLE[n]} h-9 w-9 cursor-pointer items-center justify-center rounded-[3px] transition-colors duration-200 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-coral ${tone} ${hover}`}
          >
            <ColumnsIcon n={n} />
          </button>
        );
      })}
    </div>
  );
}

const sorts = {
  recommended: { label: "Recommended", fn: () => 0 },
  "price-asc": { label: "Price: low to high", fn: (a: ProductSummary, b: ProductSummary) => a.from_price - b.from_price },
  "price-desc": { label: "Price: high to low", fn: (a: ProductSummary, b: ProductSummary) => b.from_price - a.from_price },
} as const;

type SortKey = keyof typeof sorts;

export default function ProductGrid({
  products,
  itemLabel = "sofa",
}: {
  products: ProductSummary[];
  itemLabel?: string;
}) {
  const [sort, setSort] = useState<SortKey>("recommended");
  const [open, setOpen] = useState(false);
  const [cols, setCols] = useState<Cols | null>(null);
  const layout = cols === 1 ? "row" : cols !== null && cols >= 5 ? "compact" : "default";
  const menuRef = useRef<HTMLDivElement>(null);
  const sorted = useMemo(() => [...products].sort(sorts[sort].fn), [products, sort]);
  const plural = products.length === 1 ? itemLabel : `${itemLabel}s`;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="font-body text-sm text-charcoal/55">
          <span className="font-semibold text-charcoal">{products.length}</span> {plural}
        </p>
        <div className="flex items-center gap-2 font-body text-sm text-charcoal/55">
          <span className="hidden sm:inline">Sort by</span>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white py-2 pl-4 pr-4 font-body text-sm font-medium text-charcoal transition-colors hover:border-charcoal/30 focus:border-charcoal focus:outline-none"
            >
              {sorts[sort].label}
              <Icon
                name="chevron"
                className={`h-4 w-4 text-charcoal/55 transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
            {open && (
              <ul
                role="listbox"
                aria-label="Sort products"
                className="absolute right-0 z-30 mt-2 min-w-full overflow-hidden rounded-2xl border border-stone bg-white py-1.5 font-body text-sm shadow-soft"
              >
                {(Object.keys(sorts) as SortKey[]).map((key) => {
                  const active = key === sort;
                  return (
                    <li key={key} role="option" aria-selected={active}>
                      <button
                        type="button"
                        onClick={() => {
                          setSort(key);
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                          active
                            ? "bg-sand font-medium text-charcoal"
                            : "text-charcoal/75 hover:bg-ivory hover:text-charcoal"
                        }`}
                      >
                        {sorts[key].label}
                        {active && <Icon name="check" className="h-4 w-4 text-forest" strokeWidth={2.4} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
      {products.length > 1 && (
        <div className="mb-6 flex justify-center border-t border-stone pt-5 md:mb-8">
          <ColumnSwitcher choice={cols} onChange={setCols} />
        </div>
      )}
      <div className={`grid ${GRID[cols ?? "default"]}`}>
        {sorted.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} layout={layout} />
        ))}
      </div>
    </div>
  );
}
