import { z } from 'zod';
import { difficultySchema } from '@/games/sudoku/schemas/difficulty';

/** Nickname limits, the same as the database's check (`sudoku_scores`). */
export const NICKNAME_MAX = 20;

/**
 * A leaderboard name: 1 to 20 letters, numbers, spaces, dots, dashes or underscores, trimmed.
 * The database checks the same, so a forged request fails there too.
 */
export const nicknameSchema = z
  .string()
  .trim()
  .min(1, 'Type a name first.')
  .max(NICKNAME_MAX, `Use ${NICKNAME_MAX} characters or fewer.`)
  .regex(/^[\p{L}\p{N} ._-]+$/u, 'Use letters, numbers, spaces, dots or dashes.');

/** What the browser sends when a player posts a solved game. */
export const newOnlineScoreSchema = z.object({
  difficulty: difficultySchema,
  nickname: nicknameSchema,
  /** Seconds; the database refuses under 10 and over a day. */
  timeSeconds: z.number().int().min(10).max(86_400),
  mistakes: z.number().int().min(0).max(1000),
  hintsUsed: z.number().int().min(0).max(5),
});

export type NewOnlineScore = z.infer<typeof newOnlineScoreSchema>;

/** One row of `sudoku_top_scores`, read back from the database. */
export const onlineScoreSchema = z.object({
  rank: z.coerce.number().int().min(1),
  nickname: z.string(),
  time_seconds: z.number().int().min(0),
  is_you: z.boolean(),
});

export type OnlineScore = z.infer<typeof onlineScoreSchema>;
