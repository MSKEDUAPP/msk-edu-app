export function Logo({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="#FF6A3D" />
      <path d="M32 8 44 32 32 28 20 32Z" fill="#FFE7C4" />
      <path d="M56 32 32 44 36 32 32 20Z" fill="#7CDBD0" />
      <path d="M32 56 20 32 32 36 44 32Z" fill="#F5B400" />
      <path d="M8 32 32 20 28 32 32 44Z" fill="#8EB0FF" />
      <circle cx="32" cy="32" r="5" fill="#fff" />
    </svg>
  )
}
