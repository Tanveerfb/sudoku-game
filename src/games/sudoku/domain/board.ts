/**
 * The board and its rules: pure functions, no React, no storage.
 *
 * A board is 9 rows of 9 numbers, 0 for an empty cell and 1–9 for a digit.
 */

/** A 9×9 grid; 0 is an empty cell. */
export type Board = number[][];

/** Notes per cell: `notes[row][col][digit]` is true when that digit is pencilled in. Index 0 is unused. */
export type Notes = boolean[][][];

export const SIZE = 9;
export const BOX = 3;
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** An empty 9×9 board. */
export function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
}

/** Empty notes for every cell. */
export function emptyNotes(): Notes {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => Array<boolean>(10).fill(false))
  );
}

/** A deep copy of a board. */
export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row]);
}

/** A deep copy of a notes grid. */
export function cloneNotes(notes: Notes): Notes {
  return notes.map((row) => row.map((cell) => [...cell]));
}

/** Where `num` already appears in the row, column and box of (row, col), ignoring that cell. */
export function findConflicts(
  board: Board,
  row: number,
  col: number,
  num: number
): { row: boolean; column: boolean; box: boolean } {
  let inRow = false;
  let inCol = false;
  let inBox = false;
  for (let i = 0; i < SIZE; i++) {
    if (i !== col && board[row][i] === num) inRow = true;
    if (i !== row && board[i][col] === num) inCol = true;
  }
  const boxRow = Math.floor(row / BOX) * BOX;
  const boxCol = Math.floor(col / BOX) * BOX;
  for (let r = boxRow; r < boxRow + BOX; r++) {
    for (let c = boxCol; c < boxCol + BOX; c++) {
      if ((r !== row || c !== col) && board[r][c] === num) inBox = true;
    }
  }
  return { row: inRow, column: inCol, box: inBox };
}

/** True if placing `num` at (row, col) breaks no row, column or box rule. */
export function isValidMove(board: Board, row: number, col: number, num: number): boolean {
  const c = findConflicts(board, row, col, num);
  return !c.row && !c.column && !c.box;
}

/**
 * Why placing `num` at (row, col) is wrong, in one short sentence for the player.
 *
 * Checked against the board *before* the number was placed. A move can break no rule and
 * still be wrong, because the puzzle has exactly one solution.
 */
export function explainMistake(board: Board, row: number, col: number, num: number): string {
  const c = findConflicts(board, row, col, num);
  const places: string[] = [];
  if (c.row) places.push('row');
  if (c.column) places.push('column');
  if (c.box) places.push('3×3 box');

  if (places.length > 0) {
    const list =
      places.length === 1
        ? places[0]
        : places.slice(0, -1).join(', ') + ' and ' + places[places.length - 1];
    return `There's already a ${num} in this ${list}.`;
  }
  return `${num} doesn't fit here — it would make the puzzle unsolvable.`;
}

/** True when every cell matches the solution. */
export function isBoardComplete(board: Board, solution: Board): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}

/** How many cells hold a digit. */
export function countFilled(board: Board): number {
  let n = 0;
  for (const row of board) for (const v of row) if (v !== 0) n++;
  return n;
}

/** How many of each digit are placed correctly; index 0 is unused. */
export function correctCounts(board: Board, solution: Board): number[] {
  const counts = Array<number>(10).fill(0);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = board[r][c];
      if (v > 0 && v === solution[r][c]) counts[v]++;
    }
  }
  return counts;
}
