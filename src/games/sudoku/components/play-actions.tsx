'use client';

import { useSudokuStore } from '@/games/sudoku/stores/sudoku-store';
import { useBoardUiStore } from '@/games/sudoku/stores/board-ui-store';
import { MAX_UNDO } from '@/games/sudoku/domain/game';
import { Button } from '@/components/ui/button';
import { RulesSheet } from '@/games/sudoku/components/rules-sheet';

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** Above the number keys: mistakes so far and undos left. */
export function PlayStatus() {
  const mistakes = useSudokuStore((s) => s.game?.mistakes ?? 0);
  const undosLeft = useSudokuStore((s) => s.game?.undosRemaining ?? MAX_UNDO);
  return (
    <div className="flex items-center gap-4 text-sm text-ink-muted">
      <span className="flex items-center gap-1.5">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        {plural(mistakes, 'mistake')}
      </span>
      <span>Undo · {undosLeft} left</span>
    </div>
  );
}

/**
 * Below the number keys: Erase / Undo / Notes, the hint, and the keyboard line with How to
 * play (the locked mockup's controls column).
 */
export function PlayActions() {
  const game = useSudokuStore((s) => s.game);
  const isPaused = useSudokuStore((s) => s.isPaused);
  const erase = useSudokuStore((s) => s.erase);
  const undo = useSudokuStore((s) => s.undo);
  const hint = useSudokuStore((s) => s.hint);
  const noteMode = useBoardUiStore((s) => s.noteMode);
  const toggleNoteMode = useBoardUiStore((s) => s.toggleNoteMode);

  const active = game?.status === 'playing' && !isPaused;
  const undosLeft = game?.undosRemaining ?? MAX_UNDO;
  const hintsLeft = game?.hintsRemaining ?? 0;
  const canUndo = active && undosLeft > 0 && (game?.history.length ?? 0) > 0;

  return (
    <>
      <div className="grid grid-cols-3 gap-1.5">
        <Button variant="outline" size="lg" className="text-sm" onClick={erase} disabled={!active}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" />
            <path d="m18 9-6 6M12 9l6 6" />
          </svg>
          Erase
        </Button>
        <Button variant="outline" size="lg" className="text-sm" onClick={undo} disabled={!canUndo}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
          Undo
        </Button>
        <Button
          variant="toggle"
          size="lg"
          className="text-sm"
          aria-pressed={noteMode}
          onClick={toggleNoteMode}
          disabled={!active}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
          {noteMode ? 'Notes on' : 'Notes'}
        </Button>
      </div>

      <Button variant="hint" size="lg" width="full" className="text-sm" onClick={hint} disabled={!active || hintsLeft <= 0}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z" />
        </svg>
        Hint · {hintsLeft} left
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p className="hidden text-sm leading-relaxed text-ink-muted pad:block">
          Arrows move · 1–9 enter · N notes · Delete erases · Ctrl+Z undoes
        </p>
        <RulesSheet />
      </div>
    </>
  );
}
