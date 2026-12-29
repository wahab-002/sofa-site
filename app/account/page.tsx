import type { Metadata } from "next";
import AccountClient from "@/components/shop/AccountClient";

export const metadata: Metadata = {
  title: "My Account | The Sofa Hub",
  description: "Your favourites, basket and recently viewed sofas.",
  robots: { index: false, follow: true },
};

export default function AccountPage() {
  return <AccountClient />;
}
