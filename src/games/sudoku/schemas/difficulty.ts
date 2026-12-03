import { z } from 'zod';

/** The three difficulties, declared once (rules/node.md §STATE). */
export const difficultySchema = z.enum(['easy', 'medium', 'hard']);

export type Difficulty = z.infer<typeof difficultySchema>;

/** In the order the game lists them. */
export const DIFFICULTIES = difficultySchema.options;
