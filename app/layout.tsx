import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import SiteShell from "@/components/SiteShell";
import { getAllProducts } from "@/lib/products";
import { buildSearchIndex } from "@/lib/search";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Sofas UK | Quality Sofas, Delivered | The Sofa Hub",
  description:
    "Shop quality corner, 3-seater and 3+2 sofa sets with UK delivery and cash on delivery available.",
  openGraph: { siteName: SITE_NAME, locale: "en_GB", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#151D32",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getAllProducts();
  const sofas = [...products]
    .sort((a, b) => a.name.localeCompare(b.name, "en-GB", { sensitivity: "base" }))
    .map((p) => ({
      name: p.name,
      href: p.href ?? `/products/${p.slug}`,
    }));
  const searchDocs = buildSearchIndex(products);

  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable}`}>
      <body className="bg-ivory font-body text-graphite">
        <SiteShell sofas={sofas} searchDocs={searchDocs}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
