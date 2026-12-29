"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const SHOW_AFTER_PX = 400;

/** Small floating back-to-top button, bottom-left. Fades in after scrolling down, and hides while the footer (which has its own up arrow) is in view. */
export default function FloatingBackToTop() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, [pathname]);

  const visible = scrolled && !footerInView;
  // Product pages have a sticky order bar on mobile/tablet, so sit above it there (same as the floating buttons).
  const isProductPage = pathname?.startsWith("/products/") ?? false;
  const position = isProductPage ? "bottom-24 left-6 lg:bottom-6" : "bottom-6 left-6";

  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed z-40 flex h-11 w-11 items-center justify-center rounded-full border border-stone bg-white text-navy shadow-soft transition-[opacity,color,border-color] duration-300 hover:border-coral hover:text-coral focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 motion-reduce:transition-none ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      } ${position}`}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
