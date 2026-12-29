"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "./Icon";
import { whatsappLink } from "@/lib/site";

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  // Product pages have a sticky order bar on mobile/tablet, so sit higher there (same as the Sofia launcher).
  const isProductPage = pathname.startsWith("/products/");
  const position = isProductPage
    ? "bottom-24 right-4 lg:bottom-8 lg:right-8"
    : "bottom-5 right-5 md:bottom-8 md:right-8";

  return (
    <a
      href={whatsappLink("Hi, I have a question about your sofas.")}
      target="_blank"
      rel="nofollow noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`group fixed z-40 flex h-14 items-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,0.65),0_4px_12px_-2px_rgba(21,29,50,0.18)] transition-[box-shadow] duration-300 hover:shadow-[0_14px_36px_-8px_rgba(37,211,102,0.8),0_6px_16px_-2px_rgba(21,29,50,0.22)] ${position}`}
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center">
        <WhatsAppIcon className="h-7 w-7" />
      </span>
      <span aria-hidden="true" className="hidden max-w-0 overflow-hidden transition-[max-width] duration-300 ease-out group-hover:max-w-[200px] motion-reduce:transition-none md:block">
        <span className="block whitespace-nowrap pr-5 font-body text-sm font-semibold">Chat with us</span>
      </span>
      <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-whatsapp bg-white transition-colors duration-300 group-hover:border-whatsapp" />
    </a>
  );
}
