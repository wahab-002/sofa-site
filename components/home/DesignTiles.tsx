import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { designCategories } from "@/lib/site";

export default function DesignTiles() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {designCategories.map((d, i) => (
        <Link
          key={d.slug}
          href={`/shop/${d.slug}`}
          className="card card-hover group relative flex flex-col overflow-hidden"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[3px] origin-left scale-x-0 bg-coral transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
          />
          <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
            <Image
              src={`${d.image}?v=12`}
              alt={d.label}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover object-center transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
              priority={i < 3}
            />
          </div>

          <div className="flex flex-1 items-end justify-between gap-4 px-5 py-5 md:px-6">
            <div className="min-w-0">
              <p className="font-body text-[10px] font-semibold uppercase tracking-[0.22em] text-coral-deep">
                Collection
              </p>
              <h3 className="mt-1.5 font-display text-[1.6rem] font-semibold leading-tight text-navy md:text-[1.85rem]">
                {d.label}
              </h3>
              <p className="mt-1 font-body text-sm text-graphite/60">{d.desc}</p>
            </div>
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-[3px] text-coral transition-colors duration-300 group-hover:bg-coral group-hover:text-white">
              <Icon name="arrow" className="h-4 w-4" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
