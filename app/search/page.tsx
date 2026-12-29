import type { Metadata } from "next";
import { getAllProducts } from "@/lib/products";
import { buildSearchIndex } from "@/lib/search";
import SearchResults from "@/components/shop/SearchResults";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search | The Sofa Hub",
  description: "Search sofas, collections, colours, sizes and guides at The Sofa Hub.",
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: { searchParams?: { q?: string | string[] } }) {
  const raw = Array.isArray(searchParams?.q) ? searchParams?.q[0] : searchParams?.q;
  const products = await getAllProducts();
  return <SearchResults docs={buildSearchIndex(products)} initialQuery={(raw ?? "").slice(0, 100)} />;
}
