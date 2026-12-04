'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSudokuStore } from '@/games/sudoku/stores/sudoku-store';
import { useBoardUiStore } from '@/games/sudoku/stores/board-ui-store';
import { SudokuBoard } from '@/games/sudoku/components/sudoku-board';
import { NumberPad } from '@/games/sudoku/components/number-pad';
import { GameControls } from '@/games/sudoku/components/game-controls';
import { PlayActions, PlayStatus } from '@/games/sudoku/components/play-actions';
import { ConfirmNewGameSheet, ContinueSheet, SolvedSheet } from '@/games/sudoku/components/game-sheets';
import { hasProgress } from '@/games/sudoku/domain/game';
import { difficultySchema, type Difficulty } from '@/games/sudoku/schemas/difficulty';
import { sudokuData } from '@/games/sudoku/data';
import { useMounted } from '@/hooks/use-mounted';
import { Button } from '@/components/ui/button';

const ARROWS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** `/?difficulty=hard` (the leaderboard's empty state links here) picks the first game's level. */
function requestedDifficulty(): Difficulty | null {
  const parsed = difficultySchema.safeParse(new URLSearchParams(window.location.search).get('difficulty'));
  return parsed.success ? parsed.data : null;
}

export default function Home() {
  const game = useSudokuStore((s) => s.game);
  const isPaused = useSudokuStore((s) => s.isPaused);
  const { findSavedGame, start, continueSaved, enter, erase, undo, tick, pause, resume } =
    useSudokuStore.getState();

  // The device's unfinished game, read once after hydration so server and client markup match.
  const mounted = useMounted();
  const saved = useMemo(() => (mounted ? findSavedGame() : null), [mounted, findSavedGame]);
  const showContinue = mounted && saved !== null && game === null;

  // No saved game: start one, at the level the link asked for or easy.
  useEffect(() => {
    if (mounted && saved === null && useSudokuStore.getState().game === null) {
      start(requestedDifficulty() ?? 'easy');
    }
  }, [mounted, saved, start]);

  const status = game?.status;

  // A new game mid-puzzle asks first; a fresh or finished one switches at once.
  const [pendingStart, setPendingStart] = useState<Difficulty | null>(null);
  const requestStart = (d: Difficulty) => {
    const current = useSudokuStore.getState().game;
    if (current && hasProgress(current)) setPendingStart(d);
    else start(d);
  };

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

  // Keyboard play
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing' || isPaused) return;
      // Leave typing and open sheets alone.
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, [role="dialog"]')) return;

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
  const [solvedDismissed, setSolvedDismissed] = useState<object | null>(null);
  const isBest = useMemo(() => {
    if (!isWon || !game) return false;
    const times = sudokuData
      .listLocalScores()
      .filter((s) => s.difficulty === game.difficulty)
      .map((s) => s.time);
    return times.length > 0 && game.timer <= Math.min(...times);
  }, [isWon, game]);

  return (
    <main className="mx-auto box-border flex w-full max-w-5xl flex-1 flex-wrap items-start justify-center gap-7 px-4 pt-3 pb-7">
      <section aria-label="Board" className="flex max-w-xl grow basis-85 flex-col gap-2.5">
        <GameControls onRequestStart={requestStart} />
        <div className="relative">
          <SudokuBoard />
          {isPaused && status === 'playing' && (
            <div className="absolute inset-2.5 flex flex-col items-center justify-center gap-3 bg-ground/90 backdrop-blur-xs">
              <span className="font-display text-3xl font-bold">Paused</span>
              <Button onClick={resume}>Resume</Button>
            </div>
          )}
        </div>
      </section>

      <section aria-label="Controls" className="flex max-w-xl grow basis-70 flex-col gap-3.5 pad:pt-14">
        <PlayStatus />
        <NumberPad />
        <PlayActions />
      </section>

      <ContinueSheet
        open={showContinue}
        difficulty={saved?.difficulty ?? 'easy'}
        timer={saved?.timer ?? 0}
        onContinue={continueSaved}
        onStart={start}
      />
      <ConfirmNewGameSheet
        pending={pendingStart}
        onConfirm={(d) => {
          setPendingStart(null);
          start(d);
        }}
        onCancel={() => setPendingStart(null)}
      />
      {game && (
        <SolvedSheet
          open={isWon && solvedDismissed !== game}
          onOpenChange={(next) => {
            if (!next) setSolvedDismissed(game);
          }}
          difficulty={game.difficulty}
          time={game.timer}
          mistakes={game.mistakes}
          hints={game.hintsUsed}
          isBest={isBest}
          onStart={start}
        />
      )}
    </main>
  );
}
