'use client';

import { Suspense, use } from 'react';
import Link from 'next/link';
import { BrushedList, BrushedListItem, BrushedListSkeleton } from '@/components/brushed-list';
import { EmptyState } from '@/components/empty-state';
import { ErrorBoundary } from '@/components/error-boundary';
import { Button, buttonVariants } from '@/components/ui/button';
import { OnlineScoresError } from '@/games/sudoku/data';
import type { OnlineScore } from '@/games/sudoku/schemas/online-score';
import type { Difficulty } from '@/games/sudoku/schemas/difficulty';
import { formatClock } from '@/lib/format-clock';
import { cn } from '@/lib/cn';

/** The list itself: name and time only, top three ranks in moss, your row marked. */
function TopList({ request, difficulty }: { request: Promise<OnlineScore[]>; difficulty: Difficulty }) {
  const rows = use(request);
  if (rows.length === 0) {
    return (
      <EmptyState
        title={`No ${difficulty} times yet`}
        action={
          <Link href={`/?difficulty=${difficulty}`} className={cn(buttonVariants())}>
            Play {difficulty}
          </Link>
        }
      >
        Be the first: solve {difficulty === 'easy' ? 'an' : 'a'} {difficulty} puzzle and post your time.
      </EmptyState>
    );
  }
  return (
    <BrushedList as="ol" label={`Fastest ${difficulty} times`}>
      {rows.map((row) => (
        <BrushedListItem
          key={row.rank}
          className={cn(row.is_you && 'bg-cell-selected')}
          lead={
            <span className={cn('w-5.5 flex-none font-display text-base', row.rank <= 3 ? 'text-moss' : 'text-ink-muted')}>
              {row.rank}
            </span>
          }
          end={<span className="font-display text-lg tabular-nums">{formatClock(row.time_seconds)}</span>}
        >
          <span className={cn('text-base', row.is_you && 'font-semibold')}>{row.nickname}</span>
          {row.is_you && (
            <span className="ml-1.5 rounded-sm border border-moss px-1.5 text-xs text-moss">you</span>
          )}
        </BrushedListItem>
      ))}
    </BrushedList>
  );
}

/** Couldn't load: what happened, in words, and Try again. */
function LoadFailed({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const message =
    error instanceof OnlineScoresError ? error.message : 'The leaderboard isn’t answering right now.';
  return (
    <div role="alert" className="flex flex-col items-center gap-2.5 px-4 py-7 text-center">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-7 text-wrong">
        <path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01" />
        <path d="M3 3l18 18" />
      </svg>
      <p className="text-base font-medium">Couldn’t load the leaderboard</p>
      <p className="max-w-xs text-sm leading-normal text-ink-muted">
        {message} Your own best times are still below.
      </p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/**
 * The online leaderboard for one difficulty: loading rows in its own shape, the list, an
 * ensō when empty, the error in words with Try again. `request` is made by the page.
 */
export function OnlineBoard({
  request,
  difficulty,
  onRetry,
}: {
  request: Promise<OnlineScore[]> | null;
  difficulty: Difficulty;
  onRetry: () => void;
}) {
  const loading = <BrushedListSkeleton label="Loading the leaderboard" />;
  if (!request) return loading;
  return (
    <ErrorBoundary resetKey={request} fallback={(error) => <LoadFailed error={error} onRetry={onRetry} />}>
      <Suspense fallback={loading}>
        <TopList request={request} difficulty={difficulty} />
      </Suspense>
    </ErrorBoundary>
  );
}
