'use client';

import { useActivityStore, type ActivityKind } from '@/games/sudoku/stores/activity-store';
import { Sheet } from '@/components/ui/sheet';
import { BrushedList, BrushedListItem } from '@/components/brushed-list';
import { EmptyState } from '@/components/empty-state';
import { formatClock } from '@/lib/format-clock';
import { cn } from '@/lib/cn';

const DOT: Record<ActivityKind, string> = {
  mistake: 'bg-wrong',
  solved: 'bg-moss',
  hint: 'bg-ink-muted',
};

const KIND_WORD: Record<ActivityKind, string> = {
  mistake: 'Mistake',
  solved: 'Solved',
  hint: 'Hint',
};

/** This game's messages, newest first, in the sheet (the header's Activity opens it). */
export function ActivitySheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const entries = useActivityStore((s) => s.entries);
  const newestFirst = [...entries].reverse();

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Activity">
      {newestFirst.length === 0 ? (
        <EmptyState title="Nothing yet">Mistakes, hints and the solve show here as you play.</EmptyState>
      ) : (
        <BrushedList label="This game's messages">
          {newestFirst.map((e) => (
            <BrushedListItem
              key={e.id}
              className="items-start"
              lead={
                <span aria-hidden="true" className={cn('mt-1.5 size-2 flex-none rounded-full', DOT[e.kind])} />
              }
              end={
                <span className="flex-none font-display text-sm text-ink-muted tabular-nums">
                  {formatClock(e.atSeconds)}
                </span>
              }
            >
              <span className="sr-only">{KIND_WORD[e.kind]}: </span>
              <span className="text-sm leading-snug text-ink">{e.message}</span>
              {e.detail && <span className="mt-0.5 block text-xs text-ink-muted">{e.detail}</span>}
            </BrushedListItem>
          ))}
        </BrushedList>
      )}
    </Sheet>
  );
}
