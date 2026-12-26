import { PHOTO_COMING_SOON } from "@/lib/cornerPhotos";

/** Placeholder for a configuration with no real photo yet (used instead of a drawing). */
export default function PhotoComingSoon({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-b from-sand to-stone/70 text-center ${
        compact ? "p-4" : "p-8"
      } ${className}`}
    >
      <p className={`max-w-xs font-body font-medium text-charcoal/70 ${compact ? "text-xs leading-snug" : "text-base"}`}>
        {PHOTO_COMING_SOON}
      </p>
    </div>
  );
}
