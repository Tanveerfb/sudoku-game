import { describe, expect, it } from 'vitest';
import {
  clearCell,
  MAX_UNDO,
  placeNumber,
  resumeGame,
  takeHint,
  tick,
  toggleNote,
  toSavedGame,
  undoMove,
  type Cell,
  type Game,
} from '@/games/sudoku/domain/game';
import { cloneBoard, emptyNotes } from '@/games/sudoku/domain/board';
import { PUZZLE, SOLVED, seeded } from '@/games/sudoku/domain/fixtures';

function fixtureGame(overrides: Partial<Game> = {}): Game {
  return {
    puzzle: PUZZLE,
    solution: SOLVED,
    board: cloneBoard(PUZZLE),
    notes: emptyNotes(),
    difficulty: 'easy',
    status: 'playing',
    mistakes: 0,
    timer: 0,
    hintsRemaining: 5,
    hintsUsed: 0,
    history: [],
    undosRemaining: MAX_UNDO,
    ...overrides,
  };
}

const EMPTY: Cell = [0, 2]; // answer 4
const CLUE: Cell = [0, 0];

/** Every empty cell of the fixture but one, filled correctly. */
function oneLeft(): { game: Game; last: Cell } {
  const board = cloneBoard(SOLVED);
  board[0][2] = 0;
  return { game: fixtureGame({ board }), last: [0, 2] };
}

describe('placeNumber', () => {
  it('places a right number without a mistake', () => {
    const { game, event } = placeNumber(fixtureGame(), EMPTY, 4);
    expect(game.board[0][2]).toBe(4);
    expect(game.mistakes).toBe(0);
    expect(event).toBeNull();
  });

  it('counts a wrong number as a mistake, with the reason', () => {
    const { game, event } = placeNumber(fixtureGame(), EMPTY, 5);
    expect(game.mistakes).toBe(1);
    expect(event).toEqual({
      type: 'mistake',
      reason: "There's already a 5 in this row and 3×3 box.",
      mistakes: 1,
    });
  });

  it('does not count the same wrong number twice', () => {
    const first = placeNumber(fixtureGame(), EMPTY, 5).game;
    const again = placeNumber(first, EMPTY, 5);
    expect(again.game.mistakes).toBe(1);
    expect(again.event).toBeNull();
  });

  it('never changes a clue', () => {
    const start = fixtureGame();
    expect(placeNumber(start, CLUE, 1).game).toBe(start);
  });

  it('clears the notes in that cell', () => {
    const noted = toggleNote(fixtureGame(), EMPTY, 7);
    expect(placeNumber(noted, EMPTY, 4).game.notes[0][2][7]).toBe(false);
  });

  it('wins on the last right number', () => {
    const { game: start, last } = oneLeft();
    const { game, event } = placeNumber({ ...start, timer: 90 }, last, 4);
    expect(game.status).toBe('won');
    expect(event).toEqual({ type: 'won', time: 90, mistakes: 0, hintsUsed: 0 });
  });

  it('does nothing once won', () => {
    const won = fixtureGame({ status: 'won' });
    expect(placeNumber(won, EMPTY, 4).game).toBe(won);
  });
});

describe('notes and clearing', () => {
  it('toggles a note on and off', () => {
    const on = toggleNote(fixtureGame(), EMPTY, 3);
    expect(on.notes[0][2][3]).toBe(true);
    expect(toggleNote(on, EMPTY, 3).notes[0][2][3]).toBe(false);
  });

  it('adds no note to a filled cell', () => {
    const filled = placeNumber(fixtureGame(), EMPTY, 4).game;
    expect(toggleNote(filled, EMPTY, 3)).toBe(filled);
  });

  it('clears a cell, and an empty cell adds nothing to undo', () => {
    const filled = placeNumber(fixtureGame(), EMPTY, 4).game;
    const cleared = clearCell(filled, EMPTY);
    expect(cleared.board[0][2]).toBe(0);
    expect(clearCell(cleared, EMPTY)).toBe(cleared);
  });
});

describe('undoMove', () => {
  it('takes back a wrong number and its mistake', () => {
    const wrong = placeNumber(fixtureGame(), EMPTY, 5).game;
    const undone = undoMove(wrong);
    expect(undone?.game.board[0][2]).toBe(0);
    expect(undone?.game.mistakes).toBe(0);
    expect(undone?.game.undosRemaining).toBe(MAX_UNDO - 1);
    expect(undone?.selected).toEqual(EMPTY);
  });

  it('stops when the undos run out', () => {
    let g = fixtureGame();
    for (const n of [1, 2, 3, 5]) g = placeNumber(g, EMPTY, n).game;
    for (let i = 0; i < MAX_UNDO; i++) g = undoMove(g)!.game;
    expect(g.undosRemaining).toBe(0);
    expect(undoMove(g)).toBeNull();
  });

  it('keeps only the last MAX_UNDO moves', () => {
    let g = fixtureGame();
    for (const n of [1, 2, 3, 5, 6]) g = placeNumber(g, EMPTY, n).game;
    expect(g.history).toHaveLength(MAX_UNDO);
  });
});

describe('takeHint', () => {
  it('fills an empty cell with its answer and spends a hint', () => {
    const { game, cell } = takeHint(fixtureGame(), seeded(3));
    expect(cell).not.toBeNull();
    const [r, c] = cell!;
    expect(game.board[r][c]).toBe(SOLVED[r][c]);
    expect(game.hintsRemaining).toBe(4);
    expect(game.hintsUsed).toBe(1);
  });

  it('survives an undo (the June build lost the hinted number)', () => {
    const wrong = placeNumber(fixtureGame(), [8, 0], 1).game; // answer 3
    const hinted = takeHint(wrong, seeded(7));
    const [r, c] = hinted.cell!;
    const undone = undoMove(hinted.game)!.game;
    expect(undone.board[r][c]).toBe(SOLVED[r][c]);
    expect(undone.board[8][0]).toBe(0); // the wrong move is the one taken back
    expect(undone.hintsRemaining).toBe(4);
  });

  it('wins when it fills the last cell', () => {
    const { game: start } = oneLeft();
    const { game, event } = takeHint(start);
    expect(game.status).toBe('won');
    expect(event).toMatchObject({ type: 'won', hintsUsed: 1 });
  });

  it('does nothing with no hints left', () => {
    const none = fixtureGame({ hintsRemaining: 0 });
    expect(takeHint(none).game).toBe(none);
  });
});

describe('clock and saving', () => {
  it('ticks only while playing', () => {
    expect(tick(fixtureGame()).timer).toBe(1);
    expect(tick(fixtureGame({ status: 'won' })).timer).toBe(0);
  });

  it('resumes what it saved, with fresh undos', () => {
    const played = placeNumber(fixtureGame({ timer: 42 }), EMPTY, 4).game;
    const resumed = resumeGame(toSavedGame(played));
    expect(resumed.board).toEqual(played.board);
    expect(resumed.timer).toBe(42);
    expect(resumed.history).toEqual([]);
    expect(resumed.undosRemaining).toBe(MAX_UNDO);
    expect(resumed.status).toBe('playing');
  });
});
