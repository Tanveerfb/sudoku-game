import { z } from 'zod';
import { difficultySchema } from '@/games/sudoku/schemas/difficulty';

/** A 9×9 grid of 0–9; 0 is an empty cell. */
export const boardSchema = z.array(z.array(z.number().int().min(0).max(9)).length(9)).length(9);

/** Pencil marks: 9×9 cells of 10 flags (index 0 unused). */
export const notesSchema = z.array(z.array(z.array(z.boolean()).length(10)).length(9)).length(9);

/**
 * A game in progress, as kept on the device so a reload can continue it. The undo history is
 * not kept: a continued game starts with fresh undos.
 */
export const savedGameSchema = z.object({
  puzzle: boardSchema,
  solution: boardSchema,
  board: boardSchema,
  notes: notesSchema,
  difficulty: difficultySchema,
  mistakes: z.number().int().min(0),
  timer: z.number().int().min(0),
  hintsRemaining: z.number().int().min(0),
  /** Added 2026-12; saves from before it have none. */
  hintsUsed: z.number().int().min(0).default(0),
  /** Cells a hint filled, as [row, column]. Added 2026-12; older saves have none. */
  hinted: z
    .array(z.tuple([z.number().int().min(0).max(8), z.number().int().min(0).max(8)]))
    .default([]),
});

export type SavedGame = z.infer<typeof savedGameSchema>;
