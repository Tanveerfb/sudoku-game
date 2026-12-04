import { cn } from '@/lib/cn';

/**
 * The ensō: one brushed moss circle, open at the top — the board's selection mark, used for
 * empty states (design-system.md → Component kit, empty B · Ensō). Decorative.
 */
export function Enso({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={cn('size-20 text-moss', className)}
    >
      <path
        d="M78 30 C70 14 48 8 32 16 C14 26 10 52 20 68 C30 86 58 92 74 80 C86 71 90 56 86 44"
        fill="none"
        stroke="currentColor"
        strokeWidth={7}
        strokeLinecap="round"
      />
    </svg>
  );
}
