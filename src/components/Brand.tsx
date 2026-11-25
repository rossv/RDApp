export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand" aria-label="RD Studio">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 27V15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M16 21C8 21 4 15 5 8c7-.5 12 4 11 13ZM16 16C15 9 20 5 27 5c1 7-3 12-11 11Z"
            fill="currentColor"
          />
          <path
            d="m9 13 7 8m0-5 6-6"
            stroke="var(--brand-cutout)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="brand-name">
          RD <span>studio</span>
        </span>
      )}
    </div>
  )
}
