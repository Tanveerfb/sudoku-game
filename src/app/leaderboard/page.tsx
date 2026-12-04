'use client';

import { useMemo, useState } from 'react';
import { onlineScores, sudokuData } from '@/games/sudoku/data';
import { rankByDifficulty } from '@/games/sudoku/domain/leaderboard';
import { DIFFICULTIES, type Difficulty } from '@/games/sudoku/schemas/difficulty';
import { DIFFICULTY_LABELS } from '@/games/sudoku/components/game-controls';
import { OnlineBoard } from '@/games/sudoku/components/online-board';
import { useMounted } from '@/hooks/use-mounted';
import { formatClock } from '@/lib/format-clock';
import { BrushedTabs } from '@/components/brushed-tabs';
import { BrushedList, BrushedListItem } from '@/components/brushed-list';
import { BrushStroke } from '@/components/brush-stroke';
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
  // Read after hydration: the static build has neither the device's storage nor the network.
  const mounted = useMounted();
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [attempt, setAttempt] = useState(0);

  // One request per difficulty and per Try again; OnlineBoard reads it with use().
  const request = useMemo(() => {
    if (!mounted || attempt < 0) return null;
    const pending = onlineScores.listTopScores(difficulty);
    // The board's error boundary shows a failure; this only stops it being reported as unhandled.
    pending.catch(() => undefined);
    return pending;
  }, [mounted, difficulty, attempt]);

  const byDifficulty = useMemo(
    () => (mounted ? rankByDifficulty(sudokuData.listLocalScores()) : null),
    [mounted]
  );
  const [best, ...rest] = byDifficulty?.[difficulty] ?? [];
  const label = DIFFICULTY_LABELS[difficulty].toLowerCase();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5 px-5 pt-4 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-bold">Leaderboard</h1>
        <p className="text-sm text-ink-muted">The fastest solves, one best time each</p>
      </div>

      <BrushedTabs label="Difficulty" items={ITEMS} value={difficulty} onValueChange={setDifficulty} className="-ml-3" />

      <OnlineBoard request={request} difficulty={difficulty} onRetry={() => setAttempt((n) => n + 1)} />

      <section aria-labelledby="device-title" className="flex flex-col gap-3 border-t border-line pt-5">
        <h2 id="device-title" className="font-display text-xl font-semibold">
          {DIFFICULTY_LABELS[difficulty]}, on this device
        </h2>
        {byDifficulty === null ? null : best === undefined ? (
          <p className="text-sm text-ink-muted">
            No {label} puzzles solved here yet. Your best times show here, even offline.
          </p>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <p className="font-display text-4xl leading-none font-semibold tabular-nums">{formatClock(best.time)}</p>
              <BrushStroke variant="underline" width={3} className="h-1.75 w-24 text-moss" />
              <p className="text-sm text-ink-muted">
                {plural(best.mistakes, 'mistake')} · {plural(best.hintsUsed, 'hint')} · {formatDate(best.date)}
              </p>
            </div>
            {rest.length > 0 && (
              <BrushedList as="ol" label={`More ${label} times on this device`}>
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
      </section>
    </main>
  );
}
