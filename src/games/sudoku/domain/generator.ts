/**
 * Puzzle generation: a random full grid, then clues taken away while the puzzle keeps exactly
 * one solution. Pure; no React, no storage.
 */
import { cloneBoard, countFilled, emptyBoard, SIZE, type Board } from '@/games/sudoku/domain/board';
import { countSolutions, shuffleInPlace, solve } from '@/games/sudoku/domain/solver';
import type { Difficulty } from '@/games/sudoku/schemas/difficulty';

/** Clues left on the board per difficulty. */
export const CLUE_TARGETS: Record<Difficulty, number> = {
  easy: 36,
  medium: 28,
  hard: 22,
};

/**
 * Fresh grids tried before settling for the one with fewest clues. Random removal from one
 * grid often stalls a few clues above 22, so hard puzzles need several tries; each costs
 * about 12 ms in Node on the owner's PC (2026-12-04), so 8 keeps a hard puzzle near 100 ms.
 */
const MAX_ATTEMPTS = 8;

export interface Puzzle {
  puzzle: Board;
  solution: Board;
}

/** Removes clues from a full grid, in random order, while the solution stays unique. */
function removeClues(solution: Board, target: number, random: () => number): Board {
  const puzzle = cloneBoard(solution);
  const cells = shuffleInPlace(
    Array.from({ length: SIZE * SIZE }, (_, i) => i),
    random
  );
  let clues = SIZE * SIZE;
  for (const i of cells) {
    if (clues <= target) break;
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    const kept = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutions(puzzle, 2) === 1) clues--;
    else puzzle[r][c] = kept;
  }
  return puzzle;
}

/**
 * A puzzle with exactly one solution and the difficulty's number of clues — or, if no grid
 * reached it within `MAX_ATTEMPTS`, the one that came closest.
 *
 * @param random a source of numbers in [0, 1); pass a seeded one to repeat a puzzle.
 */
export function generatePuzzle(difficulty: Difficulty, random: () => number = Math.random): Puzzle {
  const target = CLUE_TARGETS[difficulty];
  let best: Puzzle | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const solution = solve(emptyBoard(), random);
    if (!solution) continue; // cannot happen for an empty board
    const puzzle = removeClues(solution, target, random);
    if (!best || countFilled(puzzle) < countFilled(best.puzzle)) best = { puzzle, solution };
    if (countFilled(puzzle) <= target) break;
  }

  if (!best) throw new Error('Could not generate a puzzle.');
  return best;
}
