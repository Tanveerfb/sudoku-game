import { cn } from '@/lib/cn';

/**
 * The hand-drawn strokes of the Ink and moss motif, one drawing each (design-system.md →
 * Brush strokes). They stretch to the box they are given and keep their line width, so the
 * same stroke serves a 60 px tab and a full-width separator. Colour comes from `currentColor`:
 * set it with a text utility (`text-moss`, `text-brush`, `text-line`).
 */
const STROKES = {
  /** Under the chosen tab, the current page and the best time. */
  underline: { viewBox: '0 0 100 8', d: 'M2 5 C25 2 60 6 98 3' },
  /** Under the title. */
  title: { viewBox: '0 0 100 8', d: 'M2 5 C30 2 70 6 98 3' },
  /** Between list rows. */
  separator: { viewBox: '0 0 300 4', d: 'M2 2 C80 3 200 1 298 2.5' },
  /** At the foot of a toast. */
  slip: { viewBox: '0 0 200 6', d: 'M2 3 C50 1 120 5 198 2' },
  /** Under a text field: the line you write on. */
  line: { viewBox: '0 0 200 6', d: 'M1 3 C50 4 140 2 199 3.5' },
} as const;

export type BrushStrokeVariant = keyof typeof STROKES;

interface BrushStrokeProps {
  variant: BrushStrokeVariant;
  /** Line width in CSS pixels. */
  width?: number;
  className?: string;
}

export function BrushStroke({ variant, width = 3, className }: BrushStrokeProps) {
  const { viewBox, d } = STROKES[variant];
  // A span carries the box: an <svg> keeps its own width when given only left and right.
  return (
    <span aria-hidden="true" className={cn('pointer-events-none block', className)}>
      <svg viewBox={viewBox} preserveAspectRatio="none" className="block size-full overflow-visible">
        <path
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={width}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
