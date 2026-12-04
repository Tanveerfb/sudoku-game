/**
 * The device's own storage: the game in progress and this device's best scores. Every read is
 * parsed with zod, so a damaged or outdated entry reads as "nothing saved" instead of
 * breaking the game.
 */
import { z } from 'zod';
import type { SudokuData } from '@/games/sudoku/data/types';
import { savedGameSchema, type SavedGame } from '@/games/sudoku/schemas/saved-game';
import { localScoreSchema, type LocalScore } from '@/games/sudoku/schemas/score';
import { DIFFICULTIES } from '@/games/sudoku/schemas/difficulty';
import { nicknameSchema } from '@/games/sudoku/schemas/online-score';
import { rankByDifficulty } from '@/games/sudoku/domain/leaderboard';

/** Storage keys. Kept from the June 2026 build so saves made then still load. */
const SAVE_KEY = 'sudoku-save';
const SCORES_KEY = 'sudoku-leaderboard';
/** The name last posted to the online leaderboard (added 2026-12). */
const NICKNAME_KEY = 'sudoku-nickname';

const localScoresSchema = z.array(localScoreSchema);

/** Reads and parses one key; null when missing, unreadable or invalid. */
function read<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null; // no localStorage (private mode, server render) or bad JSON
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the game still plays, it just won't survive a reload.
  }
}

function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // As above.
  }
}

export const localStorageData: SudokuData = {
  loadSavedGame(): SavedGame | null {
    return read(SAVE_KEY, savedGameSchema);
  },

  saveGame(game) {
    write(SAVE_KEY, game);
  },

  clearSavedGame() {
    remove(SAVE_KEY);
  },

  listLocalScores(): LocalScore[] {
    return read(SCORES_KEY, localScoresSchema) ?? [];
  },

  addLocalScore(score) {
    const ranked = rankByDifficulty([...this.listLocalScores(), score]);
    write(
      SCORES_KEY,
      DIFFICULTIES.flatMap((d) => ranked[d])
    );
  },

  loadNickname(): string | null {
    return read(NICKNAME_KEY, nicknameSchema);
  },

  saveNickname(nickname) {
    write(NICKNAME_KEY, nickname);
  },
};
