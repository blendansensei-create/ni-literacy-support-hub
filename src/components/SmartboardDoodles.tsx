/**
 * Subtle, tasteful pastel classroom doodles rendered as crisp inline SVGs
 * for the pupil-facing smartboard backdrop. Positioned away from text so
 * contrast and readability always come first.
 */
export function SmartboardDoodles() {
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top-left gentle star cluster */}
      <svg
        className="absolute top-6 left-6 w-16 h-16 text-amber-300/70"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M22 8l3.1 8.9L34 20l-8.9 3.1L22 32l-3.1-8.9L10 20l8.9-3.1L22 8z"
          fill="currentColor"
        />
        <circle cx="46" cy="24" r="3" fill="#BAE6FD" />
        <circle cx="38" cy="42" r="2.5" fill="#FBCFE8" />
      </svg>

      {/* Top-right open book doodle */}
      <svg
        className="absolute top-5 right-7 w-20 h-16 text-emerald-300/65 rotate-6"
        viewBox="0 0 80 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M40 16c-8-6-20-6-28-2v34c8-4 20-4 28 2 8-6 20-6 28-2V14c-8-4-20-4-28 2z" />
        <path d="M40 16v34" />
        <path d="M20 26h10M20 34h8M50 26h10M50 34h8" />
      </svg>

      {/* Bottom-left pastel leaf & swirl */}
      <svg
        className="absolute bottom-6 left-8 w-20 h-20 text-sky-300/65 -rotate-12"
        viewBox="0 0 80 80"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <path d="M16 58c8-18 26-28 46-32-4 20-16 36-34 40-4 1-9-3-12-8z" fill="#E0F2FE" fillOpacity="0.6" />
        <path d="M20 56c12-10 26-18 40-26" />
      </svg>

      {/* Bottom-right pencil wave */}
      <svg
        className="absolute bottom-7 right-8 w-24 h-14 text-indigo-300/65"
        viewBox="0 0 96 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 42c12-14 24 6 36-8s24-12 36-4" strokeDasharray="4 5" />
        <path d="M68 16l8-6 6 8-8 6-6-8z" fill="#FCE7F3" stroke="#F9A8D4" />
      </svg>
    </div>
  );
}
