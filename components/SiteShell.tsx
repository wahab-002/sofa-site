"use client";

import Header, { type SofaNavLink } from "./Header";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";
import FloatingBackToTop from "./FloatingBackToTop";
import CookieConsent from "./CookieConsent";
import SofiaChatWidget from "./SofiaChatWidget";
import { ShopProvider } from "./shop/ShopProvider";
import CartDrawer from "./shop/CartDrawer";
import type { SearchDoc } from "@/lib/search";

export default function SiteShell({
  sofas,
  searchDocs = [],
  children,
}: {
  sofas: SofaNavLink[];
  searchDocs?: SearchDoc[];
  children: React.ReactNode;
}) {
  return (
    <ShopProvider>
      <Header sofas={sofas} searchDocs={searchDocs} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <FloatingWhatsApp />
      <FloatingBackToTop />
      <SofiaChatWidget />
      <CookieConsent />
      <CartDrawer />
    </ShopProvider>
  );
}
