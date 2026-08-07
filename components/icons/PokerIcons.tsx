export function FedoraIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="24" cy="26" rx="22" ry="4" fill="currentColor" />
      <path d="M13 24c1-8 4-16 11-16s10 8 11 16" stroke="currentColor" strokeWidth="2" fill="none" />
      <rect x="15" y="8" width="18" height="12" rx="6" fill="currentColor" />
      <rect x="12" y="18" width="24" height="4" rx="2" fill="currentColor" />
    </svg>
  )
}

export function CardFanIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5">
        <rect x="4" y="6" width="16" height="22" rx="2" transform="rotate(-18 12 17)" fill="#111" />
        <rect x="16" y="4" width="16" height="22" rx="2" fill="#111" />
        <rect x="28" y="6" width="16" height="22" rx="2" transform="rotate(18 36 17)" fill="#111" />
      </g>
      <text x="20" y="14" fontSize="8" fill="currentColor" fontFamily="serif">A</text>
    </svg>
  )
}
