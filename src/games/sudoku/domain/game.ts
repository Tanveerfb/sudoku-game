/**
 * A game of Sudoku as pure transitions: each function takes a game and returns the next one,
 * with what the player should be told. No React, no storage, no toasts — the store does those.
 */
import {
  cloneBoard,
  cloneNotes,
  emptyNotes,
  explainMistake,
  isBoardComplete,
  SIZE,
  type Board,
  type Notes,
} from '@/games/sudoku/domain/board';
import { generatePuzzle } from '@/games/sudoku/domain/generator';
import type { Difficulty } from '@/games/sudoku/schemas/difficulty';
import type { SavedGame } from '@/games/sudoku/schemas/saved-game';

/** A cell as [row, column], each 0–8. */
export type Cell = readonly [number, number];

/** Undos per game. */
export const MAX_UNDO = 3;

/** Hints per game, by difficulty. */
export const HINTS_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 5,
  medium: 3,
  hard: 1,
};

/** What an undo puts back. */
interface Snapshot {
  board: Board;
  notes: Notes;
  mistakes: number;
  selected: Cell | null;
}

export type GameStatus = 'playing' | 'won';

export interface Game {
  puzzle: Board;
  solution: Board;
  board: Board;
  notes: Notes;
  difficulty: Difficulty;
  status: GameStatus;
  mistakes: number;
  /** Seconds played. */
  timer: number;
  hintsRemaining: number;
  hintsUsed: number;
  /** Cells filled by a hint, in the order taken; the board marks them. */
  hinted: Cell[];
  /** Most recent last; at most MAX_UNDO entries. */
  history: Snapshot[];
  undosRemaining: number;
}

/** Something the player should hear about after a move. */
export type GameEvent =
  | { type: 'mistake'; reason: string; mistakes: number }
  | { type: 'won'; time: number; mistakes: number; hintsUsed: number };

export interface MoveResult {
  game: Game;
  event: GameEvent | null;
}

/** A new game at the given difficulty. */
export function newGame(difficulty: Difficulty, random: () => number = Math.random): Game {
  const { puzzle, solution } = generatePuzzle(difficulty, random);
  return {
    puzzle,
    solution,
    board: cloneBoard(puzzle),
    notes: emptyNotes(),
    difficulty,
    status: 'playing',
    mistakes: 0,
    timer: 0,
    hintsRemaining: HINTS_BY_DIFFICULTY[difficulty],
    hintsUsed: 0,
    hinted: [],
    history: [],
    undosRemaining: MAX_UNDO,
  };
}

/**
 * True once the player has done anything on this board — a number, a note or a hint — so
 * leaving it loses something. A finished game has nothing left to lose.
 */
export function hasProgress(game: Game): boolean {
  if (game.status !== 'playing') return false;
  if (game.mistakes > 0 || game.hintsUsed > 0) return true;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (game.board[r][c] !== game.puzzle[r][c]) return true;
      if (game.notes[r][c].some(Boolean)) return true;
    }
  }
  return false;
}

/** True if a hint filled this cell. */
export function isHinted(game: Game, [row, col]: Cell): boolean {
  return game.hinted.some(([r, c]) => r === row && c === col);
}

/** A game continued from the device's save. Undos start fresh; the history is not saved. */
export function resumeGame(saved: SavedGame): Game {
  return {
    ...saved,
    board: cloneBoard(saved.board),
    notes: cloneNotes(saved.notes),
    hinted: saved.hinted.map(([r, c]) => [r, c] as const),
    status: isBoardComplete(saved.board, saved.solution) ? 'won' : 'playing',
    history: [],
    undosRemaining: MAX_UNDO,
  };
}

/** The parts of a game kept on the device. */
export function toSavedGame(game: Game): SavedGame {
  return {
    puzzle: game.puzzle,
    solution: game.solution,
    board: game.board,
    notes: game.notes,
    difficulty: game.difficulty,
    mistakes: game.mistakes,
    timer: game.timer,
    hintsRemaining: game.hintsRemaining,
    hintsUsed: game.hintsUsed,
    hinted: game.hinted.map(([r, c]) => [r, c]),
  };
}

/** True if the player may change this cell: not a clue, and the game is on. */
export function isEditable(game: Game, [row, col]: Cell): boolean {
  return game.status === 'playing' && game.puzzle[row][col] === 0;
}

function snapshot(game: Game, selected: Cell | null): Snapshot {
  return {
    board: cloneBoard(game.board),
    notes: cloneNotes(game.notes),
    mistakes: game.mistakes,
    selected,
  };
}

function pushHistory(game: Game, selected: Cell | null): Snapshot[] {
  return [...game.history, snapshot(game, selected)].slice(-MAX_UNDO);
}

function wonEvent(game: Game): GameEvent {
  return { type: 'won', time: game.timer, mistakes: game.mistakes, hintsUsed: game.hintsUsed };
}

/**
 * Puts `num` in the cell. A number that differs from the solution counts as a mistake, with a
 * reason worked out against the board before the move.
 */
export function placeNumber(game: Game, cell: Cell, num: number): MoveResult {
  if (!isEditable(game, cell)) return { game, event: null };
  const [row, col] = cell;
  if (game.board[row][col] === num) return { game, event: null };

  const board = cloneBoard(game.board);
  const notes = cloneNotes(game.notes);
  board[row][col] = num;
  notes[row][col] = Array<boolean>(10).fill(false);

  const wrong = num !== game.solution[row][col];
  const mistakes = wrong ? game.mistakes + 1 : game.mistakes;
  const won = !wrong && isBoardComplete(board, game.solution);

  const next: Game = {
    ...game,
    board,
    notes,
    mistakes,
    status: won ? 'won' : 'playing',
    history: pushHistory(game, cell),
  };

  if (wrong) {
    return {
      game: next,
      event: { type: 'mistake', reason: explainMistake(game.board, row, col, num), mistakes },
    };
  }
  return { game: next, event: won ? wonEvent(next) : null };
}

/** Pencils `num` in or out. Only on an empty cell. */
export function toggleNote(game: Game, cell: Cell, num: number): Game {
  if (!isEditable(game, cell)) return game;
  const [row, col] = cell;
  if (game.board[row][col] !== 0) return game;

  const notes = cloneNotes(game.notes);
  notes[row][col][num] = !notes[row][col][num];
  return { ...game, notes, history: pushHistory(game, cell) };
}

/** Empties the cell, number and notes. Nothing to undo if it was already empty. */
export function clearCell(game: Game, cell: Cell): Game {
  if (!isEditable(game, cell)) return game;
  const [row, col] = cell;
  const hadContent = game.board[row][col] !== 0 || game.notes[row][col].some(Boolean);
  if (!hadContent) return game;

  const board = cloneBoard(game.board);
  const notes = cloneNotes(game.notes);
  board[row][col] = 0;
  notes[row][col] = Array<boolean>(10).fill(false);
  return { ...game, board, notes, history: pushHistory(game, cell) };
}

/**
 * Fills one empty cell, chosen at random, with its answer.
 *
 * A hint is permanent: it is written into every undo snapshot as well, so an undo never takes
 * it back (before 2026-12 it did, losing the number while the hint stayed spent). It does not
 * use an undo either.
 */
export function takeHint(
  game: Game,
  random: () => number = Math.random
): MoveResult & { cell: Cell | null } {
  if (game.status !== 'playing' || game.hintsRemaining <= 0) {
    return { game, event: null, cell: null };
  }

  const open: Cell[] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (game.board[r][c] === 0) open.push([r, c]);
    }
  }
  if (open.length === 0) return { game, event: null, cell: null };

  const [row, col] = open[Math.floor(random() * open.length)];
  const value = game.solution[row][col];
  const fill = (s: { board: Board; notes: Notes }) => {
    s.board[row][col] = value;
    s.notes[row][col] = Array<boolean>(10).fill(false);
  };

  const board = cloneBoard(game.board);
  const notes = cloneNotes(game.notes);
  fill({ board, notes });
  const history = game.history.map((h) => {
    const copy = { ...h, board: cloneBoard(h.board), notes: cloneNotes(h.notes) };
    fill(copy);
    return copy;
  });

  const won = isBoardComplete(board, game.solution);
  const next: Game = {
    ...game,
    board,
    notes,
    history,
    hintsRemaining: game.hintsRemaining - 1,
    hintsUsed: game.hintsUsed + 1,
    hinted: [...game.hinted, [row, col]],
    status: won ? 'won' : 'playing',
  };
  return { game: next, event: won ? wonEvent(next) : null, cell: [row, col] };
}

/** Takes back the last move, mistakes included. Null when there is nothing to undo. */
export function undoMove(game: Game): { game: Game; selected: Cell | null } | null {
  if (game.status !== 'playing' || game.undosRemaining <= 0 || game.history.length === 0) {
    return null;
  }
  const prev = game.history[game.history.length - 1];
  return {
    game: {
      ...game,
      board: prev.board,
      notes: prev.notes,
      mistakes: prev.mistakes,
      history: game.history.slice(0, -1),
      undosRemaining: game.undosRemaining - 1,
    },
    selected: prev.selected,
  };
}

/** One second on the clock. */
export function tick(game: Game): Game {
  return game.status === 'playing' ? { ...game, timer: game.timer + 1 } : game;
}
