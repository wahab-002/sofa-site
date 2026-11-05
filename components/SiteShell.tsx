"use client";

import Header, { type SofaNavLink } from "./Header";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";

export default function SiteShell({
  sofas,
  children,
}: {
  sofas: SofaNavLink[];
  children: React.ReactNode;
}) {
  return (
    <>
      <Header sofas={sofas} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
