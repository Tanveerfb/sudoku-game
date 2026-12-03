'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSudokuStore } from '@/games/sudoku/stores/sudoku-store';
import { useBoardUiStore } from '@/games/sudoku/stores/board-ui-store';
import { SudokuBoard } from '@/games/sudoku/components/sudoku-board';
import { NumberPad } from '@/games/sudoku/components/number-pad';
import { GameControls } from '@/games/sudoku/components/game-controls';
import { DIFFICULTIES } from '@/games/sudoku/schemas/difficulty';
import { useMounted } from '@/hooks/use-mounted';
import { formatClock as formatTime } from '@/lib/format-clock';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export default function Home() {
  const game = useSudokuStore((s) => s.game);
  const isPaused = useSudokuStore((s) => s.isPaused);
  const { findSavedGame, start, continueSaved, enter, erase, undo, tick, pause, resume } =
    useSudokuStore.getState();

  // The device's unfinished game, read once after hydration so server and client markup match.
  const mounted = useMounted();
  const saved = useMemo(() => (mounted ? findSavedGame() : null), [mounted, findSavedGame]);
  const showContinueDialog = mounted && saved !== null && game === null;

  // No saved game: start an easy one.
  useEffect(() => {
    if (mounted && saved === null && useSudokuStore.getState().game === null) start('easy');
  }, [mounted, saved, start]);

  const status = game?.status;

  // Timer tick
  useEffect(() => {
    if (status !== 'playing') return;
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [status, tick]);

  // Pause when the page is hidden or the window loses focus
  useEffect(() => {
    const onVisibilityChange = () => (document.hidden ? pause() : resume());
    window.addEventListener('blur', pause);
    window.addEventListener('focus', resume);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', pause);
      window.removeEventListener('focus', resume);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [pause, resume]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing' || isPaused) return;

      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        undo();
        return;
      }
      const arrow = ARROWS[e.key];
      if (arrow) {
        e.preventDefault();
        useBoardUiStore.getState().move(arrow[0], arrow[1]);
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        enter(Number(e.key));
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        erase();
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        useBoardUiStore.getState().toggleNoteMode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, isPaused, enter, erase, undo]);

  const isWon = status === 'won';
  const difficulty = game?.difficulty ?? 'easy';
  const [winDismissed, setWinDismissed] = useState<object | null>(null);

  return (
    <main className="min-h-screen flex flex-col items-center justify-start py-4 px-4 bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-3 w-full" style={{ maxWidth: 'min(90vw, 450px)' }}>
        {/* Controls */}
        <GameControls />

        {/* Board wrapper — shows pause overlay when paused */}
        <div className="relative shadow-md rounded-sm">
          <SudokuBoard />
          {isPaused && status === 'playing' && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 border-2 border-gray-800 dark:bg-gray-950/90 dark:border-gray-400"
              style={{ backdropFilter: 'blur(2px)' }}
            >
              <span className="text-2xl font-bold text-gray-900 mb-3 dark:text-gray-100">Paused</span>
              <Button onClick={resume} variant="default">
                Resume
              </Button>
            </div>
          )}
        </div>

        {/* Number Pad */}
        <NumberPad />

        {/* Hint text */}
        <p className="text-xs text-gray-400 text-center dark:text-gray-500">
          Arrow keys to move &bull; 1–9 to enter &bull; Delete to erase &bull; N for notes &bull; Ctrl+Z to undo
        </p>
      </div>

      {/* Continue Game Dialog — closing it continues the game, the same as Continue */}
      <Dialog
        open={showContinueDialog}
        onOpenChange={(open) => {
          if (!open) continueSaved();
        }}
      >
        <DialogContent className="sm:max-w-sm shadow-none border-2 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-xl">Continue your game?</DialogTitle>
            <DialogDescription className="text-sm">
              You have a saved{' '}
              <span className="font-semibold capitalize text-foreground">{saved?.difficulty}</span>{' '}
              game at{' '}
              <span className="font-semibold text-foreground">{formatTime(saved?.timer ?? 0)}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 mt-2">
            <Button onClick={continueSaved} className="w-full">
              Continue
            </Button>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <Button
                  key={d}
                  variant="outline"
                  className="flex-1 capitalize shadow-none"
                  onClick={() => start(d)}
                >
                  {d}
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Win Dialog */}
      <Dialog
        open={isWon && winDismissed !== game}
        onOpenChange={(open) => {
          if (!open) setWinDismissed(game);
        }}
      >
        <DialogContent className="sm:max-w-sm shadow-none border-2 border-gray-200 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl text-center">You Won!</DialogTitle>
            <DialogDescription className="text-base text-center">
              Puzzle solved in{' '}
              <span className="font-semibold text-foreground">{formatTime(game?.timer ?? 0)}</span>{' '}
              with{' '}
              <span className="font-semibold text-foreground">{game?.mistakes ?? 0}</span>{' '}
              mistake{game?.mistakes !== 1 ? 's' : ''}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 mt-2">
            <Button onClick={() => start(difficulty)} className="w-full">
              Play Again ({difficulty})
            </Button>
            <div className="flex gap-2">
              {DIFFICULTIES.filter((d) => d !== difficulty).map((d) => (
                <Button
                  key={d}
                  variant="outline"
                  className="flex-1 capitalize shadow-none"
                  onClick={() => start(d)}
                >
                  {d}
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
