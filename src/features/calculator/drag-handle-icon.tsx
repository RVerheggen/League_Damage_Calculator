/** Six dots on the 16px grid of Heroicons Micro, which has no drag handle of its own. */
export function DragHandleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
      {[2, 7, 12].flatMap((y) => [4, 10].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" rx="0.5" />))}
    </svg>
  );
}
