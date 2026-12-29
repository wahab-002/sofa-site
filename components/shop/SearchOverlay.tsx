"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { formatPrice } from "@/lib/site";
import { POPULAR_SEARCHES, searchDocs, type SearchDoc, type SearchHit } from "@/lib/search";

export const TYPE_LABEL: Record<SearchDoc["type"], string> = {
  product: "Sofa",
  collection: "Collection",
  guide: "Guide",
  page: "Page",
};

export function SearchResultRow({
  hit,
  active = false,
  onNavigate,
  id,
}: {
  hit: SearchHit | SearchDoc;
  active?: boolean;
  onNavigate?: () => void;
  id?: string;
}) {
  return (
    <Link
      id={id}
      href={hit.href}
      onClick={onNavigate}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      className={`flex items-center gap-3.5 rounded-[3px] px-3 py-2.5 transition-colors ${active ? "bg-blush" : "hover:bg-ivory"}`}
    >
      <span className="relative flex h-14 w-[72px] flex-shrink-0 items-center justify-center overflow-hidden rounded-[3px] bg-ivory text-navy/40 ring-1 ring-stone">
        {hit.image ? (
          <Image src={hit.image} alt="" fill sizes="72px" className="object-cover" />
        ) : (
          <Icon name={hit.type === "product" || hit.type === "collection" ? "sofa" : hit.type === "guide" ? "sparkle" : "arrow"} className="h-6 w-6" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-body text-[15px] font-semibold text-navy">{hit.title}</span>
        {hit.subtitle && <span className="mt-0.5 block truncate font-body text-xs text-graphite/60">{hit.subtitle}</span>}
      </span>
      {typeof hit.price === "number" ? (
        <span className="whitespace-nowrap text-right font-body text-xs text-graphite/55">
          From <span className="price block text-lg leading-tight">{formatPrice(hit.price)}</span>
        </span>
      ) : (
        <span className="badge bg-platinum text-navy">{TYPE_LABEL[hit.type]}</span>
      )}
    </Link>
  );
}

export default function SearchOverlay({
  open,
  onClose,
  docs,
}: {
  open: boolean;
  onClose: () => void;
  docs: SearchDoc[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);

  const hits = useMemo(() => searchDocs(docs, query, 8), [docs, query]);
  const popular = useMemo(
    () =>
      ["Corner Sofas", "Chesterfield Sofas", "U-Shape Sofas", "3+2 Sofa Sets", "Grey Sofas"]
        .map((t) => docs.find((d) => d.title === t))
        .filter((d): d is SearchDoc => !!d),
    [docs],
  );

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(-1);
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => setActive(-1), [query]);

  if (!open) return null;

  const goToResults = () => {
    const q = query.trim();
    onClose();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (hits.length ? (a + 1) % hits.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (hits.length ? (a <= 0 ? hits.length - 1 : a - 1) : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && hits[active]) {
        onClose();
        router.push(hits[active].href);
      } else {
        goToResults();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 animate-fade-in bg-navy-deep/60" onClick={onClose} />
      <div className="absolute inset-x-0 top-0 max-h-[100dvh] animate-fade-in overflow-y-auto bg-white shadow-lift sm:inset-x-auto sm:left-1/2 sm:top-[8vh] sm:w-[min(680px,calc(100vw-2rem))] sm:-translate-x-1/2 sm:rounded-[4px]" onKeyDown={onKeyDown}>
        <div className="sticky top-0 flex items-center gap-3 border-b border-stone bg-white px-4 py-3 sm:px-5">
          <Icon name="search" className="h-5 w-5 flex-shrink-0 text-navy/60" strokeWidth={1.8} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sofas, colours, sizes, guides…"
            aria-label="Search"
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls="search-results"
            aria-activedescendant={active >= 0 ? `search-hit-${active}` : undefined}
            autoComplete="off"
            enterKeyHint="search"
            className="h-11 min-w-0 flex-1 border-0 bg-transparent font-body text-base text-navy outline-none placeholder:text-graphite/40 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[3px] text-navy transition-colors hover:bg-ivory hover:text-coral"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <div className="px-2 py-3 sm:px-3">
          {query.trim() === "" ? (
            <div className="px-2 pb-2">
              <p className="eyebrow mb-3 px-1">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setQuery(p);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full border border-stone bg-ivory px-3.5 py-1.5 font-body text-sm text-navy transition-colors hover:border-coral hover:text-coral-deep"
                  >
                    {p}
                  </button>
                ))}
              </div>
              {popular.length > 0 && (
                <>
                  <p className="eyebrow mb-2 mt-6 px-1">Browse collections</p>
                  <div role="listbox" aria-label="Collections">
                    {popular.map((d) => (
                      <SearchResultRow key={d.id} hit={d} onNavigate={onClose} />
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : hits.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="font-display text-2xl font-semibold text-navy">No results for “{query.trim()}”</p>
              <p className="mt-2 font-body text-sm text-graphite/60">Try a sofa name, colour or size, or message us on WhatsApp.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {POPULAR_SEARCHES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setQuery(p)}
                    className="rounded-full border border-stone bg-ivory px-3.5 py-1.5 font-body text-sm text-navy transition-colors hover:border-coral"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div id="search-results" role="listbox" aria-label="Search results">
                {hits.map((h, i) => (
                  <SearchResultRow key={h.id} id={`search-hit-${i}`} hit={h} active={i === active} onNavigate={onClose} />
                ))}
              </div>
              <button
                type="button"
                onClick={goToResults}
                className="mt-2 flex w-full items-center justify-between border-t border-stone px-4 py-3 font-body text-sm font-semibold text-navy transition-colors hover:text-coral-deep"
              >
                See all results for “{query.trim()}”
                <Icon name="arrow" className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
