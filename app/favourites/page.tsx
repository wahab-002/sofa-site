import type { Metadata } from "next";
import FavouritesClient from "@/components/shop/FavouritesClient";

export const metadata: Metadata = {
  title: "My Favourites | The Sofa Hub",
  description: "Sofas you have saved to your favourites.",
  robots: { index: false, follow: true },
};

export default function FavouritesPage() {
  return <FavouritesClient />;
}
