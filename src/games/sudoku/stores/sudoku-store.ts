import { create } from 'zustand';
import {
  clearCell,
  newGame,
  placeNumber,
  resumeGame,
  takeHint,
  tick,
  toggleNote,
  toSavedGame,
  undoMove,
  type Game,
  type GameEvent,
} from '@/games/sudoku/domain/game';
import { isBoardComplete } from '@/games/sudoku/domain/board';
import type { Difficulty } from '@/games/sudoku/schemas/difficulty';
import type { SavedGame } from '@/games/sudoku/schemas/saved-game';
import { sudokuData } from '@/games/sudoku/data';
import { useActivityStore } from '@/games/sudoku/stores/activity-store';
import { useBoardUiStore } from '@/games/sudoku/stores/board-ui-store';
import { formatClock } from '@/lib/format-clock';

/** The clock is written to the device this often while playing, in seconds. */
const SAVE_EVERY = 5;

interface SudokuState {
  /** Null until a game is started or continued. */
  game: Game | null;
  isPaused: boolean;

  /** The device's unfinished game, or null. A finished one left by an old build is cleared. */
  findSavedGame: () => SavedGame | null;
  start: (difficulty: Difficulty) => void;
  continueSaved: () => void;
  /** Writes `num` into the selected cell, or toggles it as a note in note mode. */
  enter: (num: number) => void;
  erase: () => void;
  hint: () => void;
  undo: () => void;
  tick: () => void;
  pause: () => void;
  resume: () => void;
}

/** Keeps the device's copy in step: the game in progress, or the score once it is won. */
function persist(game: Game): void {
  if (game.status === 'playing') {
    sudokuData.saveGame(toSavedGame(game));
    return;
  }
  sudokuData.clearSavedGame();
}

/** Tells the player, and records a win on the device's leaderboard. */
function announce(game: Game, event: GameEvent | null): void {
  if (!event) return;
  const notify = useActivityStore.getState().notify;
  if (event.type === 'mistake') {
    notify(
      'error',
      event.reason,
      game.timer,
      `${event.mistakes} mistake${event.mistakes !== 1 ? 's' : ''} so far.`
    );
    return;
  }
  sudokuData.addLocalScore({
    difficulty: game.difficulty,
    time: event.time,
    mistakes: event.mistakes,
    hintsUsed: event.hintsUsed,
    date: new Date().toISOString(),
  });
  notify(
    'success',
    'Puzzle solved!',
    game.timer,
    `${formatClock(event.time)} · ${event.mistakes} mistake${event.mistakes !== 1 ? 's' : ''}`
  );
}

/** The game being played. Interface state (selection, note mode, the log) lives in its own stores. */
export const useSudokuStore = create<SudokuState>((set, get) => {
  /** Applies a move if the game is on and not paused, then saves and announces it. */
  const play = (move: (game: Game) => { game: Game; event: GameEvent | null }) => {
    const { game, isPaused } = get();
    if (!game || game.status !== 'playing' || isPaused) return;
    const result = move(game);
    if (result.game === game) return;
    set({ game: result.game });
    persist(result.game);
    announce(result.game, result.event);
  };

  return {
    game: null,
    isPaused: false,

    findSavedGame: () => {
      const saved = sudokuData.loadSavedGame();
      if (saved && isBoardComplete(saved.board, saved.solution)) {
        sudokuData.clearSavedGame();
        return null;
      }
      return saved;
    },

    start: (difficulty) => {
      sudokuData.clearSavedGame();
      useActivityStore.getState().clear();
      useBoardUiStore.getState().reset();
      set({ game: newGame(difficulty), isPaused: false });
    },

    continueSaved: () => {
      const saved = get().findSavedGame();
      if (!saved) {
        get().start('easy');
        return;
      }
      useActivityStore.getState().clear();
      useBoardUiStore.getState().reset();
      set({ game: resumeGame(saved), isPaused: false });
    },

    enter: (num) => {
      const { selected, noteMode } = useBoardUiStore.getState();
      if (!selected) return;
      play((game) =>
        noteMode
          ? { game: toggleNote(game, selected, num), event: null }
          : placeNumber(game, selected, num)
      );
    },

    erase: () => {
      const { selected } = useBoardUiStore.getState();
      if (!selected) return;
      play((game) => ({ game: clearCell(game, selected), event: null }));
    },

    hint: () => play((game) => takeHint(game)),

    undo: () =>
      play((game) => {
        const undone = undoMove(game);
        if (!undone) return { game, event: null };
        useBoardUiStore.getState().select(undone.selected);
        return { game: undone.game, event: null };
      }),

    tick: () => {
      const { game, isPaused } = get();
      if (!game || isPaused || game.status !== 'playing') return;
      const next = tick(game);
      set({ game: next });
      if (next.timer % SAVE_EVERY === 0) persist(next);
    },

    pause: () => {
      const { game } = get();
      if (!game || game.status !== 'playing') return;
      set({ isPaused: true });
      persist(game);
    },

    resume: () => set({ isPaused: false }),
  };
});
