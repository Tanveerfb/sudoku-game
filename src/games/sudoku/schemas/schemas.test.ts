import { describe, expect, it } from 'vitest';
import { savedGameSchema } from '@/games/sudoku/schemas/saved-game';
import { localScoreSchema } from '@/games/sudoku/schemas/score';
import {
  newOnlineScoreSchema,
  nicknameSchema,
  onlineScoreSchema,
} from '@/games/sudoku/schemas/online-score';
import { emptyNotes } from '@/games/sudoku/domain/board';
import { PUZZLE, SOLVED } from '@/games/sudoku/domain/fixtures';
import { rankByDifficulty } from '@/games/sudoku/domain/leaderboard';

/** A save exactly as the June 2026 build wrote it: no hintsUsed. */
const JUNE_SAVE = {
  puzzle: PUZZLE,
  solution: SOLVED,
  board: PUZZLE,
  notes: emptyNotes(),
  difficulty: 'medium',
  mistakes: 2,
  timer: 75,
  hintsRemaining: 3,
};

describe('savedGameSchema', () => {
  it('reads a save from the June 2026 build', () => {
    const parsed = savedGameSchema.parse(JUNE_SAVE);
    expect(parsed.hintsUsed).toBe(0);
    expect(parsed.timer).toBe(75);
  });

  it('rejects a board of the wrong shape', () => {
    expect(savedGameSchema.safeParse({ ...JUNE_SAVE, board: [[1, 2, 3]] }).success).toBe(false);
  });

  it('rejects a digit out of range', () => {
    const board = PUZZLE.map((row) => [...row]);
    board[0][2] = 10;
    expect(savedGameSchema.safeParse({ ...JUNE_SAVE, board }).success).toBe(false);
  });

  it('rejects an unknown difficulty', () => {
    expect(savedGameSchema.safeParse({ ...JUNE_SAVE, difficulty: 'expert' }).success).toBe(false);
  });
});

describe('localScoreSchema and ranking', () => {
  const at = (difficulty: string, time: number, mistakes = 0) =>
    localScoreSchema.parse({ difficulty, time, mistakes, date: '2026-12-04T00:00:00.000Z' });

  it('reads a score from the June 2026 build', () => {
    expect(at('easy', 60).hintsUsed).toBe(0);
  });

  it('ranks by time, then mistakes, and keeps five per difficulty', () => {
    const scores = [at('easy', 90), at('easy', 60, 2), at('easy', 60, 1), ...[1, 2, 3, 4].map((t) => at('easy', 100 + t)), at('hard', 300)];
    const ranked = rankByDifficulty(scores);
    expect(ranked.easy.map((s) => [s.time, s.mistakes])).toEqual([
      [60, 1],
      [60, 2],
      [90, 0],
      [101, 0],
      [102, 0],
    ]);
    expect(ranked.hard).toHaveLength(1);
    expect(ranked.medium).toEqual([]);
  });
});

describe('the online leaderboard', () => {
  it('takes a nickname of 1 to 20 letters, numbers, spaces, dots or dashes, trimmed', () => {
    expect(nicknameSchema.parse('  quiet fox ')).toBe('quiet fox');
    expect(nicknameSchema.safeParse('q').success).toBe(true);
    expect(nicknameSchema.safeParse('mossbank_2.0-ü').success).toBe(true);
    expect(nicknameSchema.safeParse('a'.repeat(20)).success).toBe(true);
  });

  it('refuses an empty, long or odd nickname', () => {
    expect(nicknameSchema.safeParse('   ').success).toBe(false);
    expect(nicknameSchema.safeParse('a'.repeat(21)).success).toBe(false);
    expect(nicknameSchema.safeParse('<script>').success).toBe(false);
    expect(nicknameSchema.safeParse('drop;table').success).toBe(false);
  });

  it('refuses a score the database would refuse', () => {
    const ok = { difficulty: 'hard', nickname: 'quietfox', timeSeconds: 512, mistakes: 0, hintsUsed: 1 };
    expect(newOnlineScoreSchema.safeParse(ok).success).toBe(true);
    expect(newOnlineScoreSchema.safeParse({ ...ok, timeSeconds: 9 }).success).toBe(false);
    expect(newOnlineScoreSchema.safeParse({ ...ok, timeSeconds: 86_401 }).success).toBe(false);
    expect(newOnlineScoreSchema.safeParse({ ...ok, hintsUsed: 6 }).success).toBe(false);
    expect(newOnlineScoreSchema.safeParse({ ...ok, difficulty: 'expert' }).success).toBe(false);
  });

  it('reads a top-scores row, the rank arriving as a string from bigint', () => {
    const row = onlineScoreSchema.parse({ rank: '1', nickname: 'ravenink', time_seconds: 362, is_you: false });
    expect(row.rank).toBe(1);
    expect(onlineScoreSchema.safeParse({ rank: 1, nickname: 'x', time_seconds: 3 }).success).toBe(false);
  });
});
