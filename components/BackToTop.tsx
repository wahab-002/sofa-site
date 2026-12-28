"use client";

export default function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group absolute right-6 top-[-3rem] z-[2] flex h-28 w-28 cursor-pointer flex-col items-center justify-center rounded-full border-0 bg-navy text-center text-coral transition-colors md:right-8"
      aria-label="Back to top"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="relative top-0 transition-all duration-200 group-hover:-top-1"
      >
        <circle
          cx="14"
          cy="14"
          r="13"
          stroke="currentColor"
          strokeWidth="1.5"
          className="fill-transparent transition-colors duration-200 group-hover:fill-coral group-focus-visible:fill-coral"
        />
        <path
          d="M14 19V9M14 9L9.5 13.25M14 9L18.5 13.25"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-colors duration-200 group-hover:stroke-navy group-focus-visible:stroke-navy"
        />
      </svg>
      <span className="mt-1.5 font-body text-[0.7rem] font-semibold uppercase leading-tight tracking-[0.12em] text-coral">
        Back to top
      </span>
    </button>
  );
}
