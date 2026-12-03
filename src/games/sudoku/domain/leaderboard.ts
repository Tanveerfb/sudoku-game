/**
 * Ranking finished games. Pure; no React, no storage.
 */
import type { LocalScore } from '@/games/sudoku/schemas/score';
import { DIFFICULTIES, type Difficulty } from '@/games/sudoku/schemas/difficulty';

/** Scores kept per difficulty on the device. */
export const LOCAL_SCORES_PER_DIFFICULTY = 5;

/** Best first: faster, then fewer mistakes, then fewer hints. */
export function compareScores(a: LocalScore, b: LocalScore): number {
  return a.time - b.time || a.mistakes - b.mistakes || a.hintsUsed - b.hintsUsed;
}

/** The best `limit` scores of each difficulty, best first, grouped by difficulty. */
export function rankByDifficulty(
  scores: LocalScore[],
  limit = LOCAL_SCORES_PER_DIFFICULTY
): Record<Difficulty, LocalScore[]> {
  const out = { easy: [], medium: [], hard: [] } as Record<Difficulty, LocalScore[]>;
  for (const d of DIFFICULTIES) {
    out[d] = scores
      .filter((s) => s.difficulty === d)
      .sort(compareScores)
      .slice(0, limit);
  }
  return out;
}
