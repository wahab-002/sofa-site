"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GA_MEASUREMENT_ID } from "@/lib/site";
import { type ConsentChoice, disableGa4, loadGa4, readConsent, trackWhatsAppClick, writeConsent } from "@/lib/analytics";

/**
 * Cookie banner with equal Accept / Reject buttons. GA4 (gtag.js) is injected only after Accept;
 * nothing analytics-related loads before a choice or after Reject. Every wa.me link click fires a
 * GA4 "whatsapp_click" event (product, combination, colour) once consent is given.
 * Any element with [data-cookie-settings] reopens the banner (see footer "Cookie settings").
 */
export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const choice = readConsent();
    if (choice === "accepted") loadGa4(GA_MEASUREMENT_ID);
    else if (choice === null) setOpen(true);

    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || typeof target.closest !== "function") return;
      if (target.closest("[data-cookie-settings]")) {
        e.preventDefault();
        setOpen(true);
        return;
      }
      const link = target.closest('a[href*="wa.me/"]') as HTMLAnchorElement | null;
      if (link) trackWhatsAppClick(link.href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const choose = useCallback((choice: ConsentChoice) => {
    writeConsent(choice);
    if (choice === "accepted") loadGa4(GA_MEASUREMENT_ID);
    else disableGa4(GA_MEASUREMENT_ID);
    setOpen(false);
  }, []);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-2xl bg-white p-5 font-body text-sm text-charcoal shadow-lift ring-1 ring-charcoal/10 md:bottom-6 md:p-6"
    >
      <p className="font-display text-base font-semibold">Cookies</p>
      <p className="mt-1.5 leading-relaxed text-charcoal/70">
        We&apos;d like to use Google Analytics cookies to understand how our site is used. They are only set if you
        accept. You can change your choice any time via &ldquo;Cookie settings&rdquo; in the footer.{" "}
        <Link href="/privacy" className="font-medium text-forest underline">
          Privacy policy
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => choose("rejected")}
          className="btn btn-md w-full border border-charcoal bg-white text-charcoal hover:bg-sand"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="btn btn-md w-full border border-charcoal bg-white text-charcoal hover:bg-sand"
        >
          Accept
        </button>
      </div>
    </div>
  );
}
