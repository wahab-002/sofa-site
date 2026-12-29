"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";

type Props = {
  name: string;
  /** Price text as shown on the tile, e.g. "+£129". */
  price: string;
  selected: boolean;
  onToggle: () => void;
  /** Real photo of this extra in the selected colour, or null for the neutral placeholder. */
  src: string | null;
  alt: string;
};

type ToastState = { id: number; name: string; added: boolean } | null;

/** One shared toast for every extra tile, so a new message replaces the previous one instead of stacking. */
let toastState: ToastState = null;
let toastSeq = 0;
let toastTimer: ReturnType<typeof setTimeout> | null = null;
const toastListeners = new Set<() => void>();

function emitToast() {
  toastListeners.forEach((l) => l());
}

function showExtraToast(name: string, added: boolean) {
  toastSeq += 1;
  toastState = { id: toastSeq, name, added };
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastState = null;
    toastTimer = null;
    emitToast();
  }, 2000);
  emitToast();
}

function subscribeToast(listener: () => void) {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

const getToast = () => toastState;
const getServerToast = () => null;

/**
 * Places the toast near the order box on large screens, and bottom-centre on smaller screens,
 * above the sticky order bar and clear of the Sofia / WhatsApp buttons on the right.
 */
function toastPosition(): React.CSSProperties {
  if (typeof window === "undefined") return {};
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (vw >= 1024) {
    const order = document.getElementById("order");
    if (order) {
      const r = order.getBoundingClientRect();
      const visible = r.bottom > 80 && r.top < vh - 40;
      if (visible) {
        const top = Math.min(Math.max(r.top - 12, 88), vh - 72);
        return { top, left: r.left + r.width / 2, transform: "translate(-50%, -100%)" };
      }
      if (r.top >= vh - 40) {
        return { bottom: 32, left: r.left + r.width / 2, transform: "translateX(-50%)" };
      }
    }
    return { bottom: 32, left: "50%", transform: "translateX(-50%)" };
  }
  // Mobile / tablet: sticky order bar is ~76px tall; sit just above it, centred.
  return { bottom: 92, left: "50%", transform: "translateX(-50%)" };
}

let hostOwner: symbol | null = null;
const hostOwnerListeners = new Set<() => void>();

function ExtraToastHost() {
  const toast = useSyncExternalStore(subscribeToast, getToast, getServerToast);
  const [mounted, setMounted] = useState(false);
  const [owner] = useState(() => Symbol("extra-toast-host"));
  const isOwner = useSyncExternalStore(
    (l) => {
      hostOwnerListeners.add(l);
      return () => {
        hostOwnerListeners.delete(l);
      };
    },
    () => hostOwner === owner,
    () => false,
  );

  useEffect(() => {
    if (hostOwner === null) {
      hostOwner = owner;
      hostOwnerListeners.forEach((l) => l());
    }
    return () => {
      if (hostOwner === owner) {
        hostOwner = null;
        hostOwnerListeners.forEach((l) => l());
      }
    };
  }, [owner]);
  const [pos, setPos] = useState<React.CSSProperties>({});
  const [announce, setAnnounce] = useState("");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!toast) return;
    setPos(toastPosition());
    setAnnounce(`${toast.name} ${toast.added ? "added" : "removed"}`);
    const update = () => setPos(toastPosition());
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [toast]);

  if (!mounted || !isOwner) return null;

  return createPortal(
    <>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </div>
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="extra-toast pointer-events-none fixed z-[60] flex max-w-[min(78vw,320px)] items-center gap-2.5 rounded-full bg-navy py-2.5 pl-2.5 pr-4 text-white shadow-lift"
          style={pos}
        >
          <span
            className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${
              toast.added ? "bg-coral text-white" : "bg-white/15 text-white/80"
            }`}
            aria-hidden="true"
          >
            <Icon name={toast.added ? "check" : "minus"} className="h-4 w-4" strokeWidth={2.6} />
          </span>
          <span className="truncate font-body text-sm font-semibold tracking-[0.01em]">
            {toast.name} {toast.added ? "added" : "removed"}
          </span>
        </div>
      )}
      <style>{`
        @keyframes extra-toast-in {
          0% { opacity: 0; scale: 0.86; translate: 0 14px; }
          60% { opacity: 1; scale: 1.03; translate: 0 -2px; }
          100% { opacity: 1; scale: 1; translate: 0 0; }
        }
        .extra-toast { animation: extra-toast-in 0.48s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        @keyframes extra-badge-pop {
          0% { opacity: 0; transform: scale(0.3); }
          65% { opacity: 1; transform: scale(1.18); }
          100% { opacity: 1; transform: scale(1); }
        }
        .extra-badge-pop { animation: extra-badge-pop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        @keyframes extra-tile-tap {
          0% { transform: scale(1); }
          40% { transform: scale(0.975); }
          100% { transform: scale(1); }
        }
        .extra-tile-tap { animation: extra-tile-tap 0.28s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .extra-toast, .extra-badge-pop, .extra-tile-tap { animation: none !important; }
        }
      `}</style>
    </>,
    document.body,
  );
}

/**
 * Shared optional-extra tile (footstool, swivel chair, coffee table, …).
 * Image area matches the Verona back-style tiles: full-bleed 4:3 photo, object-cover, bg-sand, no inner padding.
 * The whole tile toggles the extra and confirms with a toast. No photo = neutral placeholder icon.
 */
export default function ExtraTile({ name, price, selected, onToggle, src, alt }: Props) {
  const [failed, setFailed] = useState(false);
  const [tap, setTap] = useState(0);

  useEffect(() => setFailed(false), [src]);

  const showPhoto = !!src && !failed;

  const handleToggle = () => {
    const willSelect = !selected;
    onToggle();
    showExtraToast(name, willSelect);
    setTap((n) => n + 1);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={selected}
        className={`relative overflow-hidden rounded-2xl border text-left transition-all ${
          selected ? "border-navy bg-white ring-1 ring-navy" : "border-stone bg-white hover:border-navy/40"
        }`}
      >
        <span key={tap} className={`block ${tap ? "extra-tile-tap" : ""}`}>
          <span className="relative block aspect-[4/3] bg-sand">
            {showPhoto ? (
              <Image
                src={src!}
                alt={alt}
                fill
                sizes="(max-width: 1024px) 45vw, 200px"
                className="object-cover"
                onError={() => setFailed(true)}
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center text-charcoal/30" aria-hidden="true">
                <Icon name="sofa" className="h-10 w-10" strokeWidth={1.4} />
              </span>
            )}
            {selected && (
              <span
                className="extra-badge-pop absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-white shadow-soft"
                aria-hidden="true"
              >
                <Icon name="check" className="h-3.5 w-3.5" strokeWidth={2.8} />
              </span>
            )}
          </span>
          <span className="block px-3 py-2.5">
            <span className="block font-body text-sm font-semibold text-charcoal">{name}</span>
            <span className="mt-0.5 block font-body text-sm text-charcoal/60">{price}</span>
          </span>
        </span>
      </button>
      <ExtraToastHost />
    </>
  );
}
