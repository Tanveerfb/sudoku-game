import { describe, expect, it } from 'vitest';
import {
  correctCounts,
  countFilled,
  emptyBoard,
  explainMistake,
  isBoardComplete,
  isValidMove,
} from '@/games/sudoku/domain/board';
import { SOLVED, PUZZLE } from '@/games/sudoku/domain/fixtures';

describe('isValidMove', () => {
  it('allows any digit on an empty board', () => {
    expect(isValidMove(emptyBoard(), 4, 4, 7)).toBe(true);
  });

  it('rejects a digit already in the row', () => {
    const b = emptyBoard();
    b[0][8] = 5;
    expect(isValidMove(b, 0, 0, 5)).toBe(false);
  });

  it('rejects a digit already in the column', () => {
    const b = emptyBoard();
    b[8][0] = 5;
    expect(isValidMove(b, 0, 0, 5)).toBe(false);
  });

  it('rejects a digit already in the box', () => {
    const b = emptyBoard();
    b[2][2] = 5;
    expect(isValidMove(b, 0, 0, 5)).toBe(false);
  });

  it('ignores the cell itself', () => {
    const b = emptyBoard();
    b[0][0] = 5;
    expect(isValidMove(b, 0, 0, 5)).toBe(true);
  });
});

describe('explainMistake', () => {
  it('names one place', () => {
    const b = emptyBoard();
    b[0][8] = 3;
    expect(explainMistake(b, 0, 0, 3)).toBe("There's already a 3 in this row.");
  });

  it('names two places with "and"', () => {
    const b = emptyBoard();
    b[0][1] = 3; // same row and same box
    expect(explainMistake(b, 0, 0, 3)).toBe("There's already a 3 in this row and 3×3 box.");
  });

  it('names three places', () => {
    const b = emptyBoard();
    b[0][5] = 3; // row
    b[5][0] = 3; // column
    b[1][1] = 3; // box
    expect(explainMistake(b, 0, 0, 3)).toBe(
      "There's already a 3 in this row, column and 3×3 box."
    );
  });

  it('says the puzzle would be unsolvable when no rule is broken', () => {
    expect(explainMistake(emptyBoard(), 0, 0, 3)).toBe(
      "3 doesn't fit here — it would make the puzzle unsolvable."
    );
  });
});

describe('isBoardComplete', () => {
  it('is true only when every cell matches', () => {
    expect(isBoardComplete(SOLVED, SOLVED)).toBe(true);
    expect(isBoardComplete(PUZZLE, SOLVED)).toBe(false);
  });
});

describe('counts', () => {
  it('counts filled cells', () => {
    expect(countFilled(emptyBoard())).toBe(0);
    expect(countFilled(SOLVED)).toBe(81);
  });

  it('counts only correct placements per digit', () => {
    const b = emptyBoard();
    b[0][0] = SOLVED[0][0];
    b[0][1] = SOLVED[0][1] === 9 ? 8 : 9; // wrong
    const counts = correctCounts(b, SOLVED);
    expect(counts[SOLVED[0][0]]).toBe(1);
    expect(counts.reduce((a, n) => a + n, 0)).toBe(1);
  });
});
