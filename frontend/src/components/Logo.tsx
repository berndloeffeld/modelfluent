export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg aria-hidden="true" className="size-8" viewBox="0 0 32 32" fill="none">
        <rect className="stroke-ink" x="1" y="1" width="30" height="30" rx="7" strokeWidth="2" />
        <g strokeWidth="4" strokeLinecap="round">
          <path className="stroke-ink" d="M9 9.5h7M16 16h7M9 22.5h7" />
          <path className="stroke-control" d="M22 9.5h1M9 16h1" />
        </g>
        <path className="stroke-accent" d="M22.5 20v5" strokeWidth="3" />
      </svg>
      <span className="text-item font-semibold">
        model<span className="text-accent">fluent</span>
      </span>
    </span>
  )
}
