"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { POPULAR_SEARCHES, searchDocs, type SearchDoc } from "@/lib/search";
import { SearchResultRow, TYPE_LABEL } from "./SearchOverlay";

const GROUPS: SearchDoc["type"][] = ["product", "collection", "guide", "page"];
const GROUP_TITLES: Record<SearchDoc["type"], string> = {
  product: "Sofas",
  collection: "Collections",
  guide: "Guides",
  page: "Help & information",
};

export default function SearchResults({ docs, initialQuery }: { docs: SearchDoc[]; initialQuery: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => setQuery(initialQuery), [initialQuery]);

  const hits = useMemo(() => searchDocs(docs, query), [docs, query]);
  const trimmed = query.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <section className="container-site py-10 md:py-14">
      <p className="eyebrow">Search</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-navy md:text-5xl">
        {trimmed ? <>Results for “{trimmed}”</> : "Search our sofas"}
      </h1>

      <form onSubmit={submit} role="search" className="mt-6 flex max-w-2xl items-center gap-2 rounded-[3px] border border-stone bg-white p-1.5 pl-4 focus-within:border-navy/40">
        <Icon name="search" className="h-5 w-5 flex-shrink-0 text-navy/60" strokeWidth={1.8} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sofas, colours, sizes, guides…"
          aria-label="Search"
          className="h-11 min-w-0 flex-1 bg-transparent font-body text-base text-navy outline-none placeholder:text-graphite/40 focus-visible:outline-none"
        />
        <button type="submit" className="btn btn-navy btn-md">
          Search
        </button>
      </form>

      {trimmed === "" ? (
        <div className="mt-8">
          <p className="eyebrow mb-3">Popular searches</p>
          <Popular onPick={(p) => router.replace(`/search?q=${encodeURIComponent(p)}`)} />
        </div>
      ) : hits.length === 0 ? (
        <div className="mt-10 rounded-[4px] border border-stone bg-white px-6 py-12 text-center">
          <h2 className="font-display text-3xl font-semibold text-navy">No results for “{trimmed}”</h2>
          <p className="mt-2 font-body text-graphite/60">Check the spelling, or try a sofa name, colour or size.</p>
          <div className="mt-6 flex justify-center">
            <Popular onPick={(p) => router.replace(`/search?q=${encodeURIComponent(p)}`)} />
          </div>
          <Link href="/shop/all" className="btn btn-primary btn-md mt-7">
            Browse all sofas <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-5 font-body text-sm text-graphite/60">
            {hits.length} result{hits.length === 1 ? "" : "s"}
          </p>
          <div className="mt-6 space-y-10">
            {GROUPS.map((g) => {
              const group = hits.filter((h) => h.type === g);
              if (group.length === 0) return null;
              return (
                <div key={g}>
                  <h2 className="mb-3 font-display text-2xl font-semibold text-navy">
                    {GROUP_TITLES[g]} <span className="font-body text-sm font-normal text-graphite/50">({group.length})</span>
                  </h2>
                  <div className="divide-y divide-stone rounded-[4px] border border-stone bg-white p-1.5">
                    {group.map((h) => (
                      <SearchResultRow key={h.id} hit={h} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      <span className="sr-only">{TYPE_LABEL.product}</span>
    </section>
  );
}

function Popular({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
      {POPULAR_SEARCHES.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPick(p)}
          className="rounded-full border border-stone bg-white px-3.5 py-1.5 font-body text-sm text-navy transition-colors hover:border-coral hover:text-coral-deep"
        >
          {p}
        </button>
      ))}
    </div>
  );
}
