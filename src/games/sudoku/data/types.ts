import type { SavedGame } from '@/games/sudoku/schemas/saved-game';
import type { LocalScore } from '@/games/sudoku/schemas/score';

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
}
