/** Simple line illustrations of each wearable concept. Illustrative only, not real products. */
export default function DeviceGlyph({ type, className = 'h-10 w-10' }) {
  const common = {
    className,
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  switch (type) {
    case 'bracelet':
      return (
        <svg {...common}>
          <ellipse cx="24" cy="24" rx="16" ry="9" />
          <ellipse cx="24" cy="24" rx="12" ry="6" />
          <circle cx="24" cy="15" r="2.5" fill="currentColor" />
        </svg>
      )
    case 'keychain':
      return (
        <svg {...common}>
          <circle cx="24" cy="10" r="5" />
          <path d="M24 15v6" />
          <rect x="15" y="21" width="18" height="18" rx="5" />
          <circle cx="24" cy="30" r="3" fill="currentColor" />
        </svg>
      )
    case 'ring':
      return (
        <svg {...common}>
          <circle cx="24" cy="28" r="11" />
          <circle cx="24" cy="28" r="7" />
          <path d="M20 14h8l3 5H17l3-5Z" />
        </svg>
      )
    case 'necklace':
      return (
        <svg {...common}>
          <path d="M8 8c0 14 7 22 16 22s16-8 16-22" />
          <path d="m24 30 5 5-5 7-5-7 5-5Z" />
          <circle cx="24" cy="36" r="1.6" fill="currentColor" />
        </svg>
      )
    case 'hairpin':
      return (
        <svg {...common}>
          <path d="M14 6c0 12 4 20 10 20" />
          <path d="M30 6c0 12-4 20-10 20" />
          <path d="M24 26v14" />
          <circle cx="24" cy="42" r="2.2" fill="currentColor" />
        </svg>
      )
    case 'child_watch':
    case 'watch':
      return (
        <svg {...common}>
          <rect x="14" y="14" width="20" height="20" rx="6" />
          <path d="M18 14l1-8h10l1 8M18 34l1 8h10l1-8" />
          <circle cx="24" cy="24" r="4" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="12" />
        </svg>
      )
  }
}
