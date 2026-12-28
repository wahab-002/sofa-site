"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "./Icon";
import { whatsappLink } from "@/lib/site";

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  // Product pages have their own sticky order bar.
  if (pathname.startsWith("/products/")) return null;

  return (
    <a
      href={whatsappLink("Hi, I have a question about your sofas.")}
      target="_blank"
      rel="nofollow noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-whatsapp text-white shadow-lift md:bottom-8 md:right-8"
    >
      <span aria-hidden="true" className="hidden max-w-0 overflow-hidden transition-[max-width] duration-300 ease-out group-hover:max-w-[200px] motion-reduce:transition-none md:block">
        <span className="block whitespace-nowrap pl-5 font-body text-sm font-semibold">Chat with us</span>
      </span>
      <span className="flex h-14 w-14 shrink-0 items-center justify-center">
        <WhatsAppIcon className="h-7 w-7" />
      </span>
    </a>
  );
}
