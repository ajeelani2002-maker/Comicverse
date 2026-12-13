export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="28" height="28" rx="6" fill="#151521" stroke="#8B5CF6" strokeWidth="1.5" />
        <path
          d="M19.5 9.5H12.5C10.567 9.5 9 11.067 9 13V19C9 20.933 10.567 22.5 12.5 22.5H19.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M16 12L23 16L16 20V12Z" fill="#F5C542" />
      </svg>
      <span className="font-display text-xl font-extrabold tracking-wider text-white">
        COMIC<span className="text-[#8B5CF6]">VERSE</span>
      </span>
    </span>
  );
}
