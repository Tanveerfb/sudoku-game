import { describe, expect, it } from 'vitest';
import { CLUE_TARGETS, generatePuzzle } from '@/games/sudoku/domain/generator';
import { countFilled, isValidMove, type Board } from '@/games/sudoku/domain/board';
import { countSolutions, solve } from '@/games/sudoku/domain/solver';
import { PUZZLE, SOLVED, seeded } from '@/games/sudoku/domain/fixtures';
import { DIFFICULTIES } from '@/games/sudoku/schemas/difficulty';

function isFullValidGrid(b: Board): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = b[r][c];
      if (v < 1 || v > 9 || !isValidMove(b, r, c, v)) return false;
    }
  }
  return true;
}

describe('solver', () => {
  it('solves the known puzzle', () => {
    expect(solve(PUZZLE)).toEqual(SOLVED);
  });

  it('finds the known puzzle has exactly one solution', () => {
    expect(countSolutions(PUZZLE)).toBe(1);
  });

  it('stops counting at the limit', () => {
    const empty = Array.from({ length: 9 }, () => Array(9).fill(0));
    expect(countSolutions(empty, 1)).toBe(1);
    expect(countSolutions(empty, 2)).toBe(2);
    expect(countSolutions(empty, 5)).toBe(5);
  });

  it('reports no solution for broken givens', () => {
    const b = PUZZLE.map((row) => [...row]);
    b[0][2] = 5; // a second 5 in row 0
    expect(countSolutions(b)).toBe(0);
    expect(solve(b)).toBeNull();
  });

  it('gives a full valid grid from an empty board', () => {
    const grid = solve(
      Array.from({ length: 9 }, () => Array(9).fill(0)),
      seeded(1)
    );
    expect(grid).not.toBeNull();
    expect(isFullValidGrid(grid!)).toBe(true);
  });
});

describe('generatePuzzle', () => {
  for (const difficulty of DIFFICULTIES) {
    it(`makes ${difficulty} puzzles with one solution that matches`, () => {
      for (let seed = 1; seed <= 5; seed++) {
        const { puzzle, solution } = generatePuzzle(difficulty, seeded(seed));
        expect(isFullValidGrid(solution)).toBe(true);
        expect(countSolutions(puzzle)).toBe(1);
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (puzzle[r][c] !== 0) expect(puzzle[r][c]).toBe(solution[r][c]);
          }
        }
      }
    });
  }

  it('hits the clue count for easy and medium', () => {
    for (let seed = 1; seed <= 5; seed++) {
      expect(countFilled(generatePuzzle('easy', seeded(seed)).puzzle)).toBe(CLUE_TARGETS.easy);
      expect(countFilled(generatePuzzle('medium', seeded(seed)).puzzle)).toBe(CLUE_TARGETS.medium);
    }
  });

  it('keeps hard within two clues of its target, always below medium', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const clues = countFilled(generatePuzzle('hard', seeded(seed)).puzzle);
      expect(clues).toBeGreaterThanOrEqual(CLUE_TARGETS.hard);
      expect(clues).toBeLessThanOrEqual(CLUE_TARGETS.hard + 2);
    }
  });

  it('repeats a puzzle from the same seed', () => {
    expect(generatePuzzle('medium', seeded(42))).toEqual(generatePuzzle('medium', seeded(42)));
  });
});
