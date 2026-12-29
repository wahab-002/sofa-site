// Header icon artwork matching the reference: thin, uniform-stroke, rounded line icons.
// Kept separate from the shared Icon set so other pages keep their existing icons.

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function HeaderIcon({
  name,
  className = "h-[22px] w-[22px]",
  strokeWidth = 1.85,
}: {
  name: "search" | "user" | "heart" | "bag";
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" {...stroke} strokeWidth={strokeWidth} aria-hidden="true">
      {name === "search" && (
        <>
          {/* Circle top-right, handle down-left */}
          <circle cx="14.1" cy="9.9" r="6.3" />
          <path d="M9.6 14.4 4.2 19.8" />
        </>
      )}
      {name === "user" && (
        <>
          <circle cx="12" cy="7.4" r="3.9" />
          {/* Wide, shallow shoulder arc */}
          <path d="M3.4 20.6c0-4.6 3.9-7.6 8.6-7.6s8.6 3 8.6 7.6" />
        </>
      )}
      {name === "heart" && (
        <path d="M12 20.8 3.9 12.9a4.9 4.9 0 0 1 0-6.9 4.7 4.7 0 0 1 6.7 0L12 7.4l1.4-1.4a4.7 4.7 0 0 1 6.7 0 4.9 4.9 0 0 1 0 6.9z" />
      )}
      {name === "bag" && (
        <>
          {/* Slightly tapered bag with rounded corners */}
          <path d="M5.6 7.6h12.8c.55 0 1 .42 1.05.97l.6 11.2c.06.8-.56 1.43-1.36 1.43H5.31c-.8 0-1.42-.63-1.36-1.43l.6-11.2c.05-.55.5-.97 1.05-.97z" />
          {/* Handle arch, legs running down into the bag */}
          <path d="M9.1 11.3V6.5a2.9 2.9 0 0 1 5.8 0v4.8" />
        </>
      )}
    </svg>
  );
}
