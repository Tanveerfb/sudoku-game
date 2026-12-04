'use client';

import { useSudokuStore } from '@/games/sudoku/stores/sudoku-store';
import { BrushedTabs } from '@/components/brushed-tabs';
import { Button } from '@/components/ui/button';
import { DIFFICULTIES, type Difficulty } from '@/games/sudoku/schemas/difficulty';
import { formatClock } from '@/lib/format-clock';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const DIFFICULTY_ITEMS = DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d] }));

/**
 * Above the board: the difficulty as brushed tabs, New game, and the clock. Starting over is
 * the page's call (it asks first when a game is under way), so both report a request.
 */
export function GameControls({ onRequestStart }: { onRequestStart: (difficulty: Difficulty) => void }) {
  const game = useSudokuStore((s) => s.game);
  const difficulty = game?.difficulty ?? 'easy';

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <BrushedTabs
        label="Difficulty"
        items={DIFFICULTY_ITEMS}
        value={difficulty}
        onValueChange={(d) => {
          if (d !== difficulty) onRequestStart(d);
        }}
      />
      <Button onClick={() => onRequestStart(difficulty)}>New game</Button>
      <div className="flex-1" />
      <span className="flex items-center gap-1.5 text-ink-muted">
        <span className="sr-only">Time</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span className="font-display text-lg text-ink tabular-nums">{formatClock(game?.timer ?? 0)}</span>
      </span>
    </div>
  );
}
