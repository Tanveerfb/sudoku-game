import { z } from 'zod';
import { difficultySchema } from '@/games/sudoku/schemas/difficulty';

/** One finished game on this device's leaderboard. */
export const localScoreSchema = z.object({
  difficulty: difficultySchema,
  /** Seconds. */
  time: z.number().int().min(0),
  mistakes: z.number().int().min(0),
  /** Added 2026-12; scores from before it have none. */
  hintsUsed: z.number().int().min(0).default(0),
  /** ISO date-time. */
  date: z.string(),
});

export type LocalScore = z.infer<typeof localScoreSchema>;
