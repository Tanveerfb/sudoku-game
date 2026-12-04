/** The active data adapters. Interface code imports from here, never an implementation. */
import { localStorageData } from '@/games/sudoku/data/local-storage';
import { supabaseScores } from '@/games/sudoku/data/supabase-scores';
import type { OnlineScores, SudokuData } from '@/games/sudoku/data/types';

/** This device: the game in progress, its best times, the nickname. */
export const sudokuData: SudokuData = localStorageData;

/** The online leaderboard. */
export const onlineScores: OnlineScores = supabaseScores;

export { OnlineScoresError } from '@/games/sudoku/data/types';
export type { OnlineScores, SudokuData };
