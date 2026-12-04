'use client';

import { useSudokuStore } from '@/games/sudoku/stores/sudoku-store';
import { useBoardUiStore } from '@/games/sudoku/stores/board-ui-store';
import { correctCounts } from '@/games/sudoku/domain/board';
import { cn } from '@/lib/cn';

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/**
 * Number keys — C · Ink rule (design-system.md → Component kit): no box, the serif digit over
 * a short moss rule that shortens as that number is placed. A row of nine on a phone, a 3×3
 * pad from the `pad` breakpoint. In notes mode the digit is small and set off to the left.
 */
export function NumberPad() {
  const game = useSudokuStore((s) => s.game);
  const isPaused = useSudokuStore((s) => s.isPaused);
  const enter = useSudokuStore((s) => s.enter);
  const noteMode = useBoardUiStore((s) => s.noteMode);

  const placed = game ? correctCounts(game.board, game.solution) : Array<number>(10).fill(0);
  const active = game?.status === 'playing' && !isPaused;

  return (
    <div className="grid grid-cols-9 gap-1.5 pad:grid-cols-3" role="group" aria-label={noteMode ? 'Numbers, notes mode' : 'Numbers'}>
      {NUMBERS.map((n) => {
        const left = Math.max(0, 9 - placed[n]);
        const done = left === 0;
        return (
          <button
            key={n}
            type="button"
            onClick={() => enter(n)}
            disabled={!active || done}
            aria-label={`${n}, ${done ? 'all placed' : `${left} left`}${isPaused ? ', unavailable while paused' : ''}`}
            className={cn(
              'flex h-key flex-col items-center justify-center gap-1 rounded-lg font-display font-semibold text-ink outline-none select-none pad:h-key-lg',
              'transition-[background-color,transform] hover:bg-cell-peer active:not-disabled:translate-y-px active:not-disabled:bg-cell-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss motion-reduce:transition-none motion-reduce:active:translate-y-0',
              'disabled:cursor-default disabled:hover:bg-transparent',
              done ? 'text-ink-muted opacity-55' : !active && 'opacity-40'
            )}
          >
            <span
              className={cn(
                'leading-none',
                noteMode ? 'self-start pl-[22%] text-lg text-ink-muted pad:text-xl' : 'text-xl pad:text-2xl',
                done && 'line-through'
              )}
            >
              {n}
            </span>
            <span aria-hidden="true" className="flex h-0.5 w-5.5 overflow-hidden rounded-full bg-line pad:h-0.75 pad:w-7.5">
              {/* The rule shortens as the number is placed: a computed width. */}
              <span className="bg-moss" style={{ width: `${(left / 9) * 100}%` }} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
