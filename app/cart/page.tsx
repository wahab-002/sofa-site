import type { Metadata } from "next";
import CartClient from "@/components/shop/CartClient";

export const metadata: Metadata = {
  title: "My Basket | The Sofa Hub",
  description: "Review the sofas in your basket and send your order on WhatsApp.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartClient />;
}
