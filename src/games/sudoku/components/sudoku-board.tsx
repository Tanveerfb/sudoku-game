'use client';

import { useEffect, useRef } from 'react';
import { useSudokuStore } from '@/games/sudoku/stores/sudoku-store';
import { useBoardUiStore } from '@/games/sudoku/stores/board-ui-store';
import { SudokuCell, type CellTone } from '@/games/sudoku/components/sudoku-cell';
import { emptyBoard, emptyNotes } from '@/games/sudoku/domain/board';
import { isHinted } from '@/games/sudoku/domain/game';

const BLANK = emptyBoard();
const BLANK_NOTES = emptyNotes();

/**
 * The ink-brush board's strokes, one drawing over the cells: the 3×3 boxes and the edge are
 * hand-brushed in `brush` (design-system.md → Component kit, board C).
 */
function BrushStrokes() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 300"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible text-brush"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round" vectorEffect="non-scaling-stroke">
        <path d="M101 3 C99 60 103 120 100 180 C98 230 102 270 100 297" strokeWidth={3.2} vectorEffect="non-scaling-stroke" />
        <path d="M200 4 C202 70 198 130 201 190 C203 240 199 275 200 296" strokeWidth={2.6} vectorEffect="non-scaling-stroke" />
        <path d="M3 100 C60 102 130 98 190 101 C240 103 275 99 297 100" strokeWidth={2.8} vectorEffect="non-scaling-stroke" />
        <path d="M4 200 C70 198 140 203 200 199 C250 197 280 201 296 200" strokeWidth={3.4} vectorEffect="non-scaling-stroke" />
        <path
          d="M4 6 C80 2 220 5 295 4 C298 80 296 220 297 295 C220 298 80 296 5 297 C2 220 4 80 4 6"
          strokeWidth={3.6}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

export function SudokuBoard() {
  const game = useSudokuStore((s) => s.game);
  const isPaused = useSudokuStore((s) => s.isPaused);
  const selected = useBoardUiStore((s) => s.selected);
  const select = useBoardUiStore((s) => s.select);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const boardRef = useRef<HTMLDivElement>(null);

  const board = game?.board ?? BLANK;
  const puzzle = game?.puzzle ?? BLANK;
  const solution = game?.solution ?? BLANK;
  const notes = game?.notes ?? BLANK_NOTES;
  const disabled = game?.status !== 'playing' || isPaused;

  const [selRow, selCol] = selected ?? [-1, -1];
  const selectedValue = selected ? board[selRow][selCol] : 0;
  const tabIndexCell = selected ? selRow * 9 + selCol : 0;

  // Keyboard moves change the selection from outside; focus follows it while focus is on the board.
  useEffect(() => {
    if (!selected || !boardRef.current?.contains(document.activeElement)) return;
    cellRefs.current[selected[0] * 9 + selected[1]]?.focus();
  }, [selected]);

  return (
    <div className="relative bg-[radial-gradient(120%_90%_at_50%_40%,color-mix(in_srgb,var(--moss)_7%,transparent),transparent_72%)] p-2.5">
      <div
        ref={boardRef}
        role="group"
        aria-label={`Sudoku board${game ? `, ${game.difficulty}` : ''}`}
        className="relative grid grid-cols-9 bg-cell shadow-board"
      >
        {board.map((row, r) =>
          row.map((value, c) => {
            const isSelected = r === selRow && c === selCol;
            const isPeer =
              r === selRow ||
              c === selCol ||
              (Math.floor(r / 3) === Math.floor(selRow / 3) && Math.floor(c / 3) === Math.floor(selCol / 3));
            const tone: CellTone =
              selectedValue !== 0 && value === selectedValue ? 'same' : isPeer ? 'peer' : 'plain';
            const isClue = puzzle[r][c] !== 0;
            return (
              <SudokuCell
                key={`${r}-${c}`}
                ref={(el) => {
                  cellRefs.current[r * 9 + c] = el;
                }}
                row={r}
                col={c}
                value={value}
                isClue={isClue}
                isWrong={!isClue && value !== 0 && value !== solution[r][c]}
                isHinted={game ? isHinted(game, [r, c]) : false}
                isSelected={isSelected}
                tone={tone}
                notes={notes[r][c]}
                tabbable={r * 9 + c === tabIndexCell}
                disabled={disabled}
                onSelect={() => select([r, c])}
              />
            );
          })
        )}
        <BrushStrokes />
      </div>
    </div>
  );
}
