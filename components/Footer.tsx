import Link from "next/link";
import Logo from "./Logo";
import Icon, { WhatsAppIcon } from "./Icon";
import BackToTop from "./BackToTop";
import CompanyDetails from "./CompanyDetails";
import { COMPANY, WHATSAPP_DISPLAY, colourCategories, designCategories, sizeCategories, trustPoints, whatsappLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="relative mt-24 bg-navy font-body text-white">
      <BackToTop />

      {/* Trust strip */}
      <div className="border-b border-white/10">
        <div className="container-site grid grid-cols-2 gap-6 py-8 pt-14 md:grid-cols-4 md:pt-16">
          {trustPoints.map((t) => (
            <div key={t.title} className="flex items-center gap-3">
              <Icon name={t.icon} className="h-6 w-6 flex-shrink-0 text-coral" />
              <div>
                <p className="text-sm font-semibold">{t.title}</p>
                <p className="text-xs text-white/55">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-site grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo light stacked />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/65">
            Quality sofas at honest prices, delivered free across the UK. Order on WhatsApp and pay cash when it arrives.
          </p>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="nofollow noopener noreferrer"
            className="mt-6 inline-flex items-center gap-3 rounded-[3px] border border-white/15 px-4 py-3 transition-colors hover:border-coral"
          >
            <WhatsAppIcon className="h-6 w-6 text-whatsapp" />
            <span>
              <span className="block text-xs text-white/55">Order or ask a question</span>
              <span className="block text-sm font-semibold">{WHATSAPP_DISPLAY}</span>
            </span>
          </a>
        </div>

        <FooterColumn title="Shop by design" className="md:col-span-3">
          {designCategories.map((d) => (
            <FooterLink key={d.slug} href={`/shop/${d.slug}`}>{d.label}</FooterLink>
          ))}
          <FooterLink href="/shop/all">All Sofas</FooterLink>
        </FooterColumn>

        <FooterColumn title="Shop by size" className="md:col-span-2">
          {sizeCategories.map((s) => (
            <FooterLink key={s.slug} href={`/shop/size/${s.slug}`}>{s.linkLabel}</FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Help" className="md:col-span-3">
          <FooterLink href="/guides">Buying Guides</FooterLink>
          <FooterLink href="/about">About Us</FooterLink>
          <FooterLink href="/contact">Contact Us</FooterLink>
          <FooterLink href="/delivery">Delivery</FooterLink>
          <FooterLink href="/returns">Returns</FooterLink>
          <FooterLink href="/privacy">Privacy</FooterLink>
          <FooterLink href="/terms">Terms</FooterLink>
          <li className="pt-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">Colours</p>
            <div className="flex gap-2">
              {colourCategories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/shop/colour/${c.slug}`}
                  title={`${c.label} sofas`}
                  className="h-6 w-6 rounded-full ring-1 ring-white/25 transition-transform hover:scale-110"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </li>
        </FooterColumn>
      </div>

      <div className="border-t border-white/10 bg-navy-deep">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <div>
            <p>© {new Date().getFullYear()} The Sofa Hub (thesofahub.co.uk) is a trading name of {COMPANY.registeredName}. All rights reserved.</p>
            <p className="mt-1 text-[11px] text-white/40">
              Independent UK retailer · 100% Cash on Delivery on arrival · Not affiliated with third-party sites.
            </p>
            <CompanyDetails
              className="mt-3 space-y-0.5 text-[11px] leading-relaxed text-white/55"
              linkClassName="underline hover:text-coral"
            />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/delivery" className="transition-colors hover:text-coral">Delivery</Link>
            <Link href="/returns" className="transition-colors hover:text-coral">Returns</Link>
            <Link href="/privacy" className="transition-colors hover:text-coral">Privacy</Link>
            <Link href="/terms" className="transition-colors hover:text-coral">Terms</Link>
            <button type="button" data-cookie-settings className="transition-colors hover:text-coral">
              Cookie settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-coral">{title}</p>
      <ul className="space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-white/75 transition-colors hover:text-coral">
        {children}
      </Link>
    </li>
  );
}
