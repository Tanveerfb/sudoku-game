import type { SavedGame } from '@/games/sudoku/schemas/saved-game';
import type { LocalScore } from '@/games/sudoku/schemas/score';
import type { Difficulty } from '@/games/sudoku/schemas/difficulty';
import type { NewOnlineScore, OnlineScore } from '@/games/sudoku/schemas/online-score';

/**
 * Every read and write the game makes (rules/app.md §DATA). Interface code calls these and
 * never touches storage itself.
 */
export interface SudokuData {
  /** The game in progress on this device, or null if there is none or it cannot be read. */
  loadSavedGame(): SavedGame | null;
  saveGame(game: SavedGame): void;
  clearSavedGame(): void;

  /** This device's best scores, every difficulty, unsorted. */
  listLocalScores(): LocalScore[];
  /** Records a finished game; keeps only the best few per difficulty. */
  addLocalScore(score: LocalScore): void;

  /** The name this device last posted under, or null. */
  loadNickname(): string | null;
  saveNickname(nickname: string): void;
}

/**
 * The online leaderboard (Supabase). Every call can fail on the network; each rejects with an
 * `OnlineScoresError` whose message is written for the player.
 */
export interface OnlineScores {
  /** The fastest players at a difficulty, one best time each, fastest first. */
  listTopScores(difficulty: Difficulty): Promise<OnlineScore[]>;
  /** Posts a solved game as this device's anonymous player, signing in first if needed. */
  postScore(score: NewOnlineScore): Promise<void>;
}

/** A failure the player can read: what happened and what to do. */
export class OnlineScoresError extends Error {
  constructor(
    message: string,
    /** True when retrying later may work (offline, a busy server); false for a refusal. */
    readonly retryable: boolean
  ) {
    super(message);
    this.name = 'OnlineScoresError';
  }
}
