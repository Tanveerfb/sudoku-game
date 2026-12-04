'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { sudokuData } from '@/games/sudoku/data';
import { rankByDifficulty } from '@/games/sudoku/domain/leaderboard';
import { DIFFICULTIES, type Difficulty } from '@/games/sudoku/schemas/difficulty';
import { DIFFICULTY_LABELS } from '@/games/sudoku/components/game-controls';
import { useMounted } from '@/hooks/use-mounted';
import { formatClock } from '@/lib/format-clock';
import { BrushedTabs } from '@/components/brushed-tabs';
import { BrushedList, BrushedListItem, BrushedListSkeleton } from '@/components/brushed-list';
import { BrushStroke } from '@/components/brush-stroke';
import { EmptyState } from '@/components/empty-state';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const ITEMS = DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }));

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export default function LeaderboardPage() {
  // Device storage is read after hydration, so the server render and the first client render match.
  const mounted = useMounted();
  const byDifficulty = useMemo(
    () => (mounted ? rankByDifficulty(sudokuData.listLocalScores()) : null),
    [mounted]
  );
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const rows = byDifficulty?.[difficulty] ?? [];
  const [best, ...rest] = rows;
  const label = DIFFICULTY_LABELS[difficulty].toLowerCase();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5 px-5 pt-4 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-bold">Leaderboard</h1>
        <p className="text-sm text-ink-muted">Your best times on this device</p>
      </div>

      <BrushedTabs label="Difficulty" items={ITEMS} value={difficulty} onValueChange={setDifficulty} className="-ml-3" />

      {byDifficulty === null ? (
        <BrushedListSkeleton label="Loading your times" />
      ) : best === undefined ? (
        <EmptyState
          title={`No ${label} puzzles solved yet`}
          action={
            <Link href={`/?difficulty=${difficulty}`} className={cn(buttonVariants())}>
              Play {difficulty === 'easy' ? 'an' : 'a'} {label} puzzle
            </Link>
          }
        >
          Finish one and your best times show here, even offline.
        </EmptyState>
      ) : (
        <>
          <section aria-labelledby="best-title" className="flex flex-col gap-1">
            <h2 id="best-title" className="text-xs text-ink-muted">
              Your best · {label}
            </h2>
            <p className="font-display text-4xl leading-none font-semibold tabular-nums">{formatClock(best.time)}</p>
            <BrushStroke variant="underline" width={3} className="h-1.75 w-24 text-moss" />
            <p className="text-sm text-ink-muted">
              {plural(best.mistakes, 'mistake')} · {plural(best.hintsUsed, 'hint')} · {formatDate(best.date)}
            </p>
          </section>

          {rest.length > 0 && (
            <BrushedList as="ol" label={`More ${label} times`}>
              {rest.map((entry, i) => (
                <BrushedListItem
                  key={`${entry.date}-${entry.time}`}
                  lead={
                    <span className={cn('w-5.5 flex-none font-display text-base', i + 2 <= 3 ? 'text-moss' : 'text-ink-muted')}>
                      {i + 2}
                    </span>
                  }
                  end={<span className="font-display text-lg tabular-nums">{formatClock(entry.time)}</span>}
                >
                  <span className="text-sm text-ink-muted">{formatDate(entry.date)}</span>
                </BrushedListItem>
              ))}
            </BrushedList>
          )}
        </>
      )}
    </main>
  );
}
