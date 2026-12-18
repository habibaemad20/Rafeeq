export default function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M12 5C6 8 6 24 12 27" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 5c6 3 6 19 0 22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3" 	fill="var(--color-coral)" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}