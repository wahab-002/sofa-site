"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon, { WhatsAppIcon } from "./Icon";
import { useShop } from "./shop/ShopProvider";
import SearchOverlay from "./shop/SearchOverlay";
import HeaderIcon from "./shop/HeaderIcon";
import type { SearchDoc } from "@/lib/search";
import Logo from "./Logo";
import { colourCategories, designCategories, sizeCategories, trustPoints } from "@/lib/site";

export type SofaNavLink = { name: string; href: string };

const quickLinks = [
  { href: "/shop/corner-sofas", label: "Corner Sofas" },
  { href: "/shop/3-2-sofa-sets", label: "3+2 Sets" },
  { href: "/shop/chesterfield-sofas", label: "Chesterfields" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
];

function CountBadge({ count, show }: { count: number; show: boolean }) {
  // Rendered only after mount (hydration-safe); shows 0 as in the reference.
  if (!show) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute -right-[2px] top-0 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-[#FCE5E0] px-[2px] font-body text-[8px] font-bold leading-none text-[#151D32]"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

const iconButton =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 hover:text-coral lg:h-[34px] lg:w-[34px] xl:h-10 xl:w-10";
// Active state uses exactly the hover styling.
const iconButtonActive = "bg-white/10 !text-coral";

export default function Header({ sofas = [], searchDocs = [] }: { sofas?: SofaNavLink[]; searchDocs?: SearchDoc[] }) {
  const { ready, favourites, cartCount, cartOpen, openCart } = useShop();
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("tsh-announcement-closed") === "1") setShowAnnouncement(false);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const dismissAnnouncement = () => {
    setShowAnnouncement(false);
    try {
      sessionStorage.setItem("tsh-announcement-closed", "1");
    } catch {
      /* storage unavailable */
    }
  };

  useEffect(() => {
    setMenuOpen(false);
    setMegaOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const openMega = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setMegaOpen(true);
  };
  const closeMega = () => {
    timeoutRef.current = setTimeout(() => setMegaOpen(false), 150);
  };

  return (
    <>
      {/* Announcement bar (Platinum Silver, dismissible from the right corner) */}
      {showAnnouncement && (
        <div className="relative bg-platinum text-navy">
          <div className="container-site flex h-9 items-center justify-center gap-8 px-11 font-body text-[12px] font-medium tracking-[0.02em] md:px-14">
            <div className="hidden items-center justify-center gap-10 md:flex">
              {trustPoints.slice(0, 3).map((t) => (
                <span key={t.title} className="flex items-center gap-2 text-navy">
                  {t.title === "Order on WhatsApp" ? (
                    <WhatsAppIcon className="h-4 w-4 flex-shrink-0 text-coral" />
                  ) : (
                    <Icon name={t.icon} className="h-[22px] w-[22px] flex-shrink-0 text-coral" strokeWidth={1.8} />
                  )}
                  {t.title}
                </span>
              ))}
            </div>
            <p className="text-navy md:hidden">
              <span className="font-semibold">Free UK delivery</span> · Cash on delivery
            </p>
          </div>
          <button
            type="button"
            onClick={dismissAnnouncement}
            aria-label="Close announcement"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center border-0 bg-transparent text-navy outline-none transition-colors hover:text-coral focus-visible:text-coral md:right-3"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      )}

      <header
        className={`sticky top-0 z-50 border-b bg-navy text-white transition-shadow duration-300 ${
          scrolled ? "border-white/10 shadow-[0_8px_24px_-16px_rgba(14,20,38,0.6)]" : "border-white/[0.06]"
        }`}
      >
        <div className="container-site relative flex h-16 items-center justify-between gap-3 md:h-20 lg:gap-6">
          {/* Mobile: hamburger on the left */}
          <button
            type="button"
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-[3px] text-white transition-colors hover:bg-white/10 hover:text-coral lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Icon name="menu" className="h-6 w-6" />
          </button>

          {/* Mobile: logo centred. Desktop: logo on the left. */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:static lg:flex-shrink-0 lg:translate-x-0 lg:translate-y-0">
            <Logo light priority className="h-8 w-auto sm:h-9 lg:h-12" />
          </div>

          <nav className="hidden h-full flex-1 items-stretch justify-center gap-0 whitespace-nowrap font-body text-[14px] font-medium tracking-[0.01em] text-white/80 lg:flex xl:gap-1">
            <div className="flex" onMouseEnter={openMega} onMouseLeave={closeMega}>
              <Link
                href="/shop/all"
                onClick={() => {
                  if (timeoutRef.current) clearTimeout(timeoutRef.current);
                  setMegaOpen(false);
                }}
                onFocus={openMega}
                aria-haspopup="true"
                aria-expanded={megaOpen}
                className={`relative flex items-center gap-1 px-3 transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-coral after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100 xl:px-4 ${
                  megaOpen || pathname === "/shop/all" ? "text-white after:scale-x-100" : "after:scale-x-0"
                }`}
              >
                Shop Sofas
                <Icon name="chevron" className={`h-4 w-4 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
              </Link>
            </div>
            {quickLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`relative flex items-center px-3 transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-coral after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100 xl:px-4 ${
                  pathname === l.href ? "text-white after:scale-x-100" : "after:scale-x-0"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex h-full items-center gap-0.5 sm:gap-1 lg:gap-0 xl:gap-2">
            <Link
              href="/contact"
              className={`relative hidden h-full items-center px-3 font-body text-[14px] font-medium tracking-[0.01em] transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-coral after:transition-transform after:duration-300 hover:text-white hover:after:scale-x-100 md:flex lg:hidden xl:flex ${
                pathname === "/contact" ? "text-white after:scale-x-100" : "text-white/80 after:scale-x-0"
              }`}
            >
              Contact
            </Link>
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search" aria-pressed={searchOpen} className={`${iconButton} ${searchOpen ? iconButtonActive : ""}`}>
              <HeaderIcon name="search" className="h-[22px] w-[22px]" strokeWidth={1.85} />
            </button>
            <Link href="/account" aria-label="Account" aria-current={pathname === "/account" ? "page" : undefined} className={`${iconButton} hidden lg:flex ${pathname === "/account" ? iconButtonActive : ""}`}>
              <HeaderIcon name="user" className="h-[22px] w-[22px]" strokeWidth={1.85} />
            </Link>
            <Link
              href="/favourites"
              aria-label={ready && favourites.length > 0 ? `Favourites, ${favourites.length} saved` : "Favourites"}
              aria-current={pathname === "/favourites" ? "page" : undefined}
              className={`${iconButton} hidden lg:flex ${pathname === "/favourites" ? iconButtonActive : ""}`}
            >
              <HeaderIcon name="heart" className="h-[22px] w-[22px]" strokeWidth={1.85} />
              <CountBadge count={favourites.length} show={ready} />
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={ready && cartCount > 0 ? `Basket, ${cartCount} item${cartCount === 1 ? "" : "s"}` : "Basket"}
              aria-haspopup="dialog"
              aria-pressed={cartOpen}
              aria-current={pathname === "/cart" ? "page" : undefined}
              className={`${iconButton} -mr-2 lg:mr-0 ${cartOpen || pathname === "/cart" ? iconButtonActive : ""}`}
            >
              <HeaderIcon name="bag" className="h-[22px] w-[22px]" strokeWidth={1.85} />
              <CountBadge count={cartCount} show={ready} />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        {megaOpen && (
          <div
            className="absolute inset-x-0 top-full hidden animate-fade-in border-t-2 border-coral bg-white text-graphite shadow-lift lg:block"
            onMouseEnter={openMega}
            onMouseLeave={closeMega}
          >
            <div className="container-site grid grid-cols-12 gap-8 py-8">
              <div className="col-span-4">
                <p className="eyebrow mb-4">Shop by design</p>
                <div className="grid grid-cols-1 gap-1.5 xl:grid-cols-2 xl:gap-2">
                  {designCategories.map((d) => (
                    <Link
                      key={d.slug}
                      href={`/shop/${d.slug}`}
                      className="group flex items-center gap-3 rounded-[3px] p-2 transition-colors hover:bg-ivory"
                    >
                      <span className="relative flex h-12 w-16 flex-shrink-0 overflow-hidden rounded-[2px] bg-ivory xl:h-14 xl:w-20">
                        <Image src={d.image} alt="" fill sizes="80px" className="object-cover" />
                      </span>
                      <span>
                        <span className="block font-body text-sm font-semibold text-navy transition-colors group-hover:text-coral-deep">{d.label}</span>
                        <span className="block font-body text-xs text-charcoal/50">{d.desc}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="col-span-2">
                <p className="eyebrow mb-4">By size</p>
                <ul className="space-y-1">
                  {sizeCategories.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/shop/size/${s.slug}`} className="block rounded-lg py-1.5 font-body text-sm text-charcoal/80 hover:text-coral-deep">
                        {s.linkLabel}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2">
                <p className="eyebrow mb-4">By colour</p>
                <ul className="space-y-1">
                  {colourCategories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/shop/colour/${c.slug}`} className="flex items-center gap-2.5 py-1.5 font-body text-sm text-charcoal/80 hover:text-coral-deep">
                        <span className="h-4 w-4 rounded-full ring-1 ring-charcoal/15" style={{ backgroundColor: c.hex }} />
                        {c.label} Sofas
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-4">
                <p className="eyebrow mb-4">All sofas A–Z</p>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                  {sofas.map((s) => (
                    <li key={s.href}>
                      <Link
                        href={s.href}
                        className="block rounded-lg py-1.5 font-body text-sm text-charcoal/80 transition-colors hover:text-coral-deep"
                      >
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="border-t border-stone bg-ivory">
              <div className="container-site flex items-center justify-between py-3 font-body text-sm">
                <span className="text-charcoal/60">
                  {sofas.length} sofa{sofas.length === 1 ? "" : "s"} · {colourCategories.length} colours
                </span>
                <Link href="/shop/all" className="link-arrow">
                  View all sofas <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-navy-deep/60" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm animate-slide-in flex-col bg-ivory shadow-lift">
            <div className="flex h-16 items-center justify-between bg-navy px-5 text-white">
              <Logo light />
              <button
                className="flex h-10 w-10 items-center justify-center rounded-[3px] transition-colors hover:bg-white/10 hover:text-coral"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <Icon name="close" className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 font-body">
              <div className="mb-6 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="flex flex-col items-center gap-1.5 rounded-[3px] border border-stone bg-white px-2 py-3 text-xs font-semibold text-navy"
                >
                  <HeaderIcon name="search" className="h-5 w-5" strokeWidth={1.85} />
                  Search
                </button>
                <Link href="/account" className="flex flex-col items-center gap-1.5 rounded-[3px] border border-stone bg-white px-2 py-3 text-xs font-semibold text-navy">
                  <HeaderIcon name="user" className="h-5 w-5" strokeWidth={1.85} />
                  Account
                </Link>
                <Link href="/favourites" className="relative flex flex-col items-center gap-1.5 rounded-[3px] border border-stone bg-white px-2 py-3 text-xs font-semibold text-navy">
                  <HeaderIcon name="heart" className="h-5 w-5" strokeWidth={1.85} />
                  Favourites
                  {ready && (
                    <span className="absolute right-2 top-2 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-[#A39382] px-[2px] text-[8px] font-normal leading-none text-white">
                      {favourites.length > 99 ? "99+" : favourites.length}
                    </span>
                  )}
                </Link>
              </div>

              <p className="eyebrow mb-3">Shop by design</p>
              <div className="grid grid-cols-2 gap-2">
                {designCategories.map((d) => (
                  <Link key={d.slug} href={`/shop/${d.slug}`} className="rounded-[3px] border border-stone bg-white p-2">
                    <span className="relative flex h-16 overflow-hidden rounded-[2px]">
                      <Image src={d.image} alt="" fill sizes="160px" className="object-cover" />
                      </span>
                    <span className="mt-2 block px-0.5 text-xs font-semibold text-navy">{d.label}
                    </span>
                  </Link>
                ))}
              </div>

              <p className="eyebrow mb-3 mt-8">By size</p>
              <div className="flex flex-wrap gap-2">
                {sizeCategories.map((s) => (
                  <Link key={s.slug} href={`/shop/size/${s.slug}`} className="rounded-[3px] border border-stone bg-white px-4 py-2 text-sm text-navy transition-colors hover:border-coral">
                    {s.label}
                  </Link>
                ))}
              </div>

              <p className="eyebrow mb-3 mt-8">By colour</p>
              <div className="flex flex-wrap gap-2">
                {colourCategories.map((c) => (
                  <Link key={c.slug} href={`/shop/colour/${c.slug}`} className="flex items-center gap-2 rounded-[3px] border border-stone bg-white px-3 py-2 text-sm text-navy transition-colors hover:border-coral">
                    <span className="h-4 w-4 rounded-full ring-1 ring-charcoal/15" style={{ backgroundColor: c.hex }} />
                    {c.label}
                  </Link>
                ))}
              </div>

              {sofas.length > 0 && (
                <>
                  <p className="eyebrow mb-3 mt-8">All sofas A–Z</p>
                  <ul className="divide-y divide-stone rounded-[3px] border border-stone bg-white">
                    {sofas.map((s) => (
                      <li key={s.href}>
                        <Link href={s.href} className="flex items-center justify-between px-4 py-3 text-sm text-charcoal hover:text-coral-deep">
                          {s.name}
                          <Icon name="arrow" className="h-3.5 w-3.5 text-charcoal/35" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-8 divide-y divide-stone border-y border-stone font-display text-xl font-semibold">
                {[
                  { href: "/shop/all", label: "All Sofas" },
                  { href: "/guides", label: "Buying Guides" },
                  { href: "/about", label: "About Us" },
                  { href: "/contact", label: "Contact" },
                ].map((l) => (
                  <Link key={l.href} href={l.href} className="flex items-center justify-between py-3.5 text-navy transition-colors hover:text-coral-deep">
                    {l.label}
                    <Icon name="arrow" className="h-4 w-4 text-charcoal/40" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-stone bg-white p-5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openCart();
                }}
                className="btn btn-navy btn-lg w-full"
              >
                <HeaderIcon name="bag" className="h-5 w-5" strokeWidth={1.85} />
                View basket{ready && cartCount > 0 ? ` (${cartCount})` : ""}
              </button>
              <p className="mt-3 text-center font-body text-xs text-charcoal/50">Free UK delivery · Cash on delivery</p>
            </div>
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} docs={searchDocs} />
    </>
  );
}
