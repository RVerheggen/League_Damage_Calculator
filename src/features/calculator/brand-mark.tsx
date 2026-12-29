/** The last sliver: a health bar with one piece cut off. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="2 14 60 36" className={className} aria-hidden="true">
      <path d="M16 18H26L14 46H4Z" fill="var(--damage-physical)" />
      <path d="M33 18H60L48 46H21Z" fill="currentColor" />
    </svg>
  );
}
