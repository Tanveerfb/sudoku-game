/** The active data adapter. Interface code imports `sudokuData` from here, never an implementation. */
import { localStorageData } from '@/games/sudoku/data/local-storage';
import type { SudokuData } from '@/games/sudoku/data/types';

export const sudokuData: SudokuData = localStorageData;
export type { SudokuData };
