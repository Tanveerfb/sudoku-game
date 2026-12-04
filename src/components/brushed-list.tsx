import { BrushStroke } from '@/components/brush-stroke';
import { cn } from '@/lib/cn';

/**
 * Lists — B · Brushed list (design-system.md → Component kit): one line per entry with a faint
 * brushed separator. The leaderboard and the activity log both use it; each row supplies its
 * own lead (a rank or a dot), body and end (a time).
 */
export function BrushedList({
  as: Tag = 'ul',
  label,
  children,
  className,
}: {
  as?: 'ul' | 'ol';
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tag aria-label={label} className={cn('m-0 flex list-none flex-col p-0', className)}>
      {children}
    </Tag>
  );
}

export function BrushedListItem({
  lead,
  end,
  children,
  className,
}: {
  lead?: React.ReactNode;
  end?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <li className={cn('relative flex items-center gap-3 px-0.5 py-3', className)}>
      {lead}
      <span className="min-w-0 flex-1">{children}</span>
      {end}
      <BrushStroke variant="separator" width={1.6} className="absolute inset-x-0 bottom-0 h-1 text-line" />
    </li>
  );
}

/** Placeholder rows in the list's own shape while it loads: brush-stroke ends, no spinner. */
export function BrushedListSkeleton({ rows = 5, label }: { rows?: number; label: string }) {
  const widths = ['w-full', 'w-4/5', 'w-11/12', 'w-2/3', 'w-5/6'];
  return (
    <div role="status" aria-busy="true" aria-label={label} className="flex flex-col gap-3 py-2">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-2 motion-safe:animate-fade-slow"
          style={{ opacity: 1 - i * 0.15 }}
        >
          <span className="size-3.5 flex-none rounded-full bg-cell-peer" />
          <span className="flex-1">
            <span className={cn('block h-3 rounded-full bg-cell-peer', widths[i % widths.length])} />
          </span>
          <span className="h-3.5 w-9 flex-none rounded-full bg-cell-same" />
        </div>
      ))}
    </div>
  );
}
