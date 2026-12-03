import { create } from 'zustand';
import type { Cell } from '@/games/sudoku/domain/game';

interface BoardUiState {
  selected: Cell | null;
  noteMode: boolean;
  select: (cell: Cell | null) => void;
  /** Moves the selection one cell; starts from the centre when nothing is selected. */
  move: (dRow: number, dCol: number) => void;
  toggleNoteMode: () => void;
  reset: () => void;
}

const clamp = (n: number) => Math.max(0, Math.min(8, n));

/** Which cell is selected and whether the pad writes notes (interface state only). */
export const useBoardUiStore = create<BoardUiState>((set) => ({
  selected: null,
  noteMode: false,
  select: (cell) => set({ selected: cell }),
  move: (dRow, dCol) =>
    set((s) => {
      const [r, c] = s.selected ?? [4, 4];
      return { selected: [clamp(r + dRow), clamp(c + dCol)] };
    }),
  toggleNoteMode: () => set((s) => ({ noteMode: !s.noteMode })),
  reset: () => set({ selected: null, noteMode: false }),
}));
