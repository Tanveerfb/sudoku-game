import { create } from 'zustand';
import { showSlip, type SlipKind } from '@/components/ui/sonner';

export type ActivityKind = SlipKind;

export interface ActivityEntry {
  id: number;
  kind: ActivityKind;
  message: string;
  detail?: string;
  /** The game clock when it happened, in seconds. */
  atSeconds: number;
}

interface ActivityState {
  entries: ActivityEntry[];
  /** Shows a paper slip and records it in this game's activity log. */
  notify: (kind: ActivityKind, message: string, atSeconds: number, detail?: string) => void;
  clear: () => void;
}

let nextId = 0;

/** The messages shown during the current game (interface state only). */
export const useActivityStore = create<ActivityState>((set) => ({
  entries: [],
  notify: (kind, message, atSeconds, detail) => {
    showSlip(kind, message, detail);
    set((s) => ({
      entries: [...s.entries, { id: ++nextId, kind, message, detail, atSeconds }],
    }));
  },
  clear: () => set({ entries: [] }),
}));
