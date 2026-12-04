'use client';

import { forwardRef } from 'react';
import { cn } from '@/lib/cn';

/** How a cell stands relative to the selection. */
export type CellTone = 'plain' | 'peer' | 'same';

interface SudokuCellProps {
  row: number;
  col: number;
  value: number;
  isClue: boolean;
  isWrong: boolean;
  isHinted: boolean;
  isSelected: boolean;
  tone: CellTone;
  notes: boolean[];
  /** Only the selected cell (or the first, before any) is in the tab order. */
  tabbable: boolean;
  disabled: boolean;
  onSelect: () => void;
}

const TONE_BG: Record<CellTone, string> = {
  plain: 'bg-cell',
  peer: 'bg-cell-peer',
  same: 'bg-cell-same',
};

/** What a screen reader hears for a cell: where it is and what is in it. */
function cellLabel(p: Pick<SudokuCellProps, 'row' | 'col' | 'value' | 'isClue' | 'isWrong' | 'isHinted' | 'notes'>): string {
  const where = `Row ${p.row + 1}, column ${p.col + 1}`;
  if (p.value) {
    const kind = p.isClue ? 'clue ' : p.isWrong ? 'wrong ' : p.isHinted ? 'from a hint ' : '';
    return `${where}, ${kind}${p.value}`;
  }
  const pencilled = p.notes.flatMap((on, n) => (on && n > 0 ? [n] : []));
  return pencilled.length ? `${where}, notes ${pencilled.join(' ')}` : `${where}, empty`;
}

/**
 * One cell of the ink-brush board (design-system.md → Component kit, board C): a real button.
 * Clues in the bold serif, the player's numbers in moss, a wrong one wavy-underlined, notes
 * as a small 3×3, a moss dot where a hint filled it, and an ensō round the selection.
 */
export const SudokuCell = forwardRef<HTMLButtonElement, SudokuCellProps>(function SudokuCell(
  { row, col, value, isClue, isWrong, isHinted, isSelected, tone, notes, tabbable, disabled, onSelect },
  ref
) {
  const hasNotes = value === 0 && notes.some(Boolean);

  return (
    <button
      ref={ref}
      type="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={cellLabel({ row, col, value, isClue, isWrong, isHinted, notes })}
      aria-current={isSelected || undefined}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onSelect();
      }}
      className={cn(
        'relative flex aspect-square min-w-0 items-center justify-center p-0 font-display text-digit leading-none select-none',
        'outline-none focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-dashed focus-visible:outline-ink',
        // Thin cell lines everywhere; the brush drawing covers the 3×3 ones.
        col < 8 && 'border-r border-line',
        row < 8 && 'border-b border-line',
        isSelected ? 'bg-cell' : TONE_BG[tone],
        isClue ? 'font-bold text-ink' : isWrong ? 'font-medium text-wrong' : 'font-medium text-moss',
        isWrong && 'underline decoration-wrong decoration-wavy underline-offset-5'
      )}
    >
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute inset-[8%] rounded-full shadow-[inset_0_0_0_2px_var(--moss),inset_0_0_0_6px_var(--cell-selected)]"
        />
      )}
      {value !== 0 ? (
        <span className="relative">{value}</span>
      ) : hasNotes ? (
        <span aria-hidden="true" className="relative grid size-full grid-cols-3 content-center font-sans text-note font-medium text-ink-muted">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <span key={n}>{notes[n] ? n : ''}</span>
          ))}
        </span>
      ) : null}
      {isHinted && (
        <span aria-hidden="true" className="absolute top-[9%] right-[9%] size-1.5 rounded-full bg-moss" />
      )}
    </button>
  );
});
