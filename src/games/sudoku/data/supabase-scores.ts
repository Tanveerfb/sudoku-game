/**
 * The online leaderboard on Supabase (the shared arcade project). Scores are inserted by this
 * device's anonymous player under row-level security; the top list is read through
 * `sudoku_top_scores`, which never exposes another player's id. The database holds every
 * limit (supabase/migrations/); the checks here only spare a pointless request.
 */
import { z } from 'zod';
import { supabaseBrowser } from '@/lib/supabase';
import { OnlineScoresError, type OnlineScores } from '@/games/sudoku/data/types';
import {
  newOnlineScoreSchema,
  onlineScoreSchema,
} from '@/games/sudoku/schemas/online-score';

const TOP_LIMIT = 10;

const OFFLINE = 'You seem to be offline. Try again when you’re back.';
const UNAVAILABLE = 'The leaderboard isn’t answering right now. Try again in a minute.';

/** Turns a thrown error (missing config, network, refusal) into one the player can read. */
function toPlayerError(error: unknown, refusal?: string): OnlineScoresError {
  if (error instanceof OnlineScoresError) return error;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return new OnlineScoresError(OFFLINE, true);
  if (refusal) return new OnlineScoresError(refusal, false);
  return new OnlineScoresError(UNAVAILABLE, true);
}

/** This device's anonymous player, signed in once and kept in storage. */
async function ensurePlayer(): Promise<void> {
  const supabase = supabaseBrowser();
  const { data } = await supabase.auth.getSession();
  if (data.session) return;
  const { error } = await supabase.auth.signInAnonymously();
  if (error) throw toPlayerError(error);
}

export const supabaseScores: OnlineScores = {
  async listTopScores(difficulty) {
    try {
      const { data, error } = await supabaseBrowser().rpc('sudoku_top_scores', {
        p_difficulty: difficulty,
        p_limit: TOP_LIMIT,
      });
      if (error) throw error;
      const parsed = z.array(onlineScoreSchema).safeParse(data);
      if (!parsed.success) throw new OnlineScoresError(UNAVAILABLE, true);
      return parsed.data;
    } catch (error) {
      throw toPlayerError(error);
    }
  },

  async postScore(score) {
    const valid = newOnlineScoreSchema.parse(score);
    try {
      await ensurePlayer();
      const { error } = await supabaseBrowser().from('sudoku_scores').insert({
        difficulty: valid.difficulty,
        nickname: valid.nickname,
        time_seconds: valid.timeSeconds,
        mistakes: valid.mistakes,
        hints_used: valid.hintsUsed,
      });
      if (error) {
        // The hourly cap raises with this hint (see the migration); everything else is a check.
        if (error.hint === 'sudoku_hourly_cap') {
          throw new OnlineScoresError('That’s a lot of solves for one hour. Post again a bit later.', false);
        }
        throw toPlayerError(error, 'The leaderboard couldn’t take that time.');
      }
    } catch (error) {
      throw toPlayerError(error);
    }
  },
};
