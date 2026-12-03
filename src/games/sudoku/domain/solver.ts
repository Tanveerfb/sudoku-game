/**
 * A fast Sudoku solver: bit masks for each row, column and box, and always the empty cell with
 * the fewest candidates next. Pure; no React, no storage.
 */
import { SIZE, type Board } from '@/games/sudoku/domain/board';

/** Bits 1–9 set: every digit is a candidate. */
const ALL = 0b1111111110;

interface SearchState {
  cells: Int8Array;
  rows: Int16Array;
  cols: Int16Array;
  boxes: Int16Array;
}

function boxIndex(row: number, col: number): number {
  return Math.floor(row / 3) * 3 + Math.floor(col / 3);
}

function bitCount(mask: number): number {
  let n = 0;
  for (let m = mask; m !== 0; m &= m - 1) n++;
  return n;
}

/** Builds the search state, or null if the givens already break a rule. */
function toState(board: Board): SearchState | null {
  const s: SearchState = {
    cells: new Int8Array(SIZE * SIZE),
    rows: new Int16Array(SIZE),
    cols: new Int16Array(SIZE),
    boxes: new Int16Array(SIZE),
  };
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = board[r][c];
      if (v === 0) continue;
      const bit = 1 << v;
      const b = boxIndex(r, c);
      if ((s.rows[r] | s.cols[c] | s.boxes[b]) & bit) return null;
      s.cells[r * SIZE + c] = v;
      s.rows[r] |= bit;
      s.cols[c] |= bit;
      s.boxes[b] |= bit;
    }
  }
  return s;
}

/** Fisher–Yates shuffle of `items`, in place, using `random` (0 ≤ x < 1). */
export function shuffleInPlace<T>(items: T[], random: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/**
 * Counts solutions up to `limit`. On reaching the limit it returns at once and leaves the
 * cells holding the last solution found, which is how `solve` reads its answer.
 */
function search(s: SearchState, limit: number, random: (() => number) | null): number {
  let best = -1;
  let bestMask = 0;
  let bestCount = 10;
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (s.cells[i] !== 0) continue;
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const mask = ALL & ~(s.rows[r] | s.cols[c] | s.boxes[boxIndex(r, c)]);
    const n = bitCount(mask);
    if (n === 0) return 0;
    if (n < bestCount) {
      best = i;
      bestMask = mask;
      bestCount = n;
      if (n === 1) break;
    }
  }
  if (best === -1) return 1; // every cell filled

  const r = Math.floor(best / SIZE);
  const c = best % SIZE;
  const b = boxIndex(r, c);
  const digits: number[] = [];
  for (let d = 1; d <= 9; d++) if (bestMask & (1 << d)) digits.push(d);
  if (random) shuffleInPlace(digits, random);

  let found = 0;
  for (const d of digits) {
    const bit = 1 << d;
    s.cells[best] = d;
    s.rows[r] |= bit;
    s.cols[c] |= bit;
    s.boxes[b] |= bit;
    found += search(s, limit - found, random);
    if (found >= limit) return found;
    s.cells[best] = 0;
    s.rows[r] &= ~bit;
    s.cols[c] &= ~bit;
    s.boxes[b] &= ~bit;
  }
  return found;
}

/** How many solutions the board has, counting no further than `limit`. */
export function countSolutions(board: Board, limit = 2): number {
  const s = toState(board);
  return s ? search(s, limit, null) : 0;
}

/**
 * One solution of the board, or null if it has none. With `random`, candidates are tried in a
 * shuffled order, so an empty board gives a random full grid.
 */
export function solve(board: Board, random: (() => number) | null = null): Board | null {
  const s = toState(board);
  if (!s || search(s, 1, random) === 0) return null;
  return Array.from({ length: SIZE }, (_, r) =>
    Array.from(s.cells.subarray(r * SIZE, r * SIZE + SIZE))
  );
}
