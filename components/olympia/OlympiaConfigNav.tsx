import Link from "next/link";
import { OLYMPIA_CONFIGS, type OlympiaConfigId } from "@/lib/olympia";

type Props = {
  active: OlympiaConfigId;
};

export default function OlympiaConfigNav({ active }: Props) {
  return (
    <nav
      aria-label="Olympia size options"
      className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1.5 md:mx-0 md:flex-wrap md:p-1.5"
    >
      {OLYMPIA_CONFIGS.map((c) => {
        const isActive = c.id === active;
        return (
          <Link
            key={c.id}
            href={`/products/olympia-sofa/${c.id}`}
            aria-current={isActive ? "page" : undefined}
            className={`flex-shrink-0 rounded-[3px] px-4 py-2 font-body text-sm ring-1 transition-colors ${
              isActive
                ? "bg-navy text-white ring-navy"
                : "bg-white text-charcoal/75 ring-stone hover:ring-charcoal/30"
            }`}
          >
            {c.shortLabel}
          </Link>
        );
      })}
    </nav>
  );
}
