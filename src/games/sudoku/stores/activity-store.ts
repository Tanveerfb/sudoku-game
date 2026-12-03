import { create } from 'zustand';
import { toast } from 'sonner';

export type ActivityType = 'error' | 'success' | 'info';

export interface ActivityEntry {
  id: number;
  type: ActivityType;
  message: string;
  description?: string;
  /** The game clock when it happened, in seconds. */
  atSeconds: number;
}

interface ActivityState {
  entries: ActivityEntry[];
  /** Shows a toast and records it in this game's activity log. */
  notify: (type: ActivityType, message: string, atSeconds: number, description?: string) => void;
  clear: () => void;
}

let nextId = 0;

/** The alerts shown during the current game (interface state only). */
export const useActivityStore = create<ActivityState>((set) => ({
  entries: [],
  notify: (type, message, atSeconds, description) => {
    const show = type === 'error' ? toast.error : type === 'success' ? toast.success : toast.info;
    show(message, description ? { description } : undefined);
    set((s) => ({
      entries: [...s.entries, { id: ++nextId, type, message, description, atSeconds }],
    }));
  },
  clear: () => set({ entries: [] }),
}));
