'use client';

import { Sheet } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { DIFFICULTIES, type Difficulty } from '@/games/sudoku/schemas/difficulty';
import { DIFFICULTY_LABELS } from '@/games/sudoku/components/game-controls';
import { formatClock } from '@/lib/format-clock';
import { PostScoreForm } from '@/games/sudoku/components/post-score-form';

/** "Continue your game?" — closing it continues, the same as Continue. */
export function ContinueSheet({
  open,
  difficulty,
  timer,
  onContinue,
  onStart,
}: {
  open: boolean;
  difficulty: Difficulty;
  timer: number;
  onContinue: () => void;
  onStart: (difficulty: Difficulty) => void;
}) {
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onContinue();
      }}
      title="Continue your game?"
      closeLabel="Close and continue"
      description={
        <>
          {difficulty === 'easy' ? 'An' : 'A'} {difficulty} game is waiting at{' '}
          <span className="font-display text-base text-ink">{formatClock(timer)}</span>.
        </>
      }
    >
      <Button size="lg" width="full" onClick={onContinue} autoFocus>
        Continue
      </Button>
      <div className="grid grid-cols-3 gap-1.5">
        {DIFFICULTIES.map((d, i) => (
          <Button key={d} variant="outline" className="text-sm" onClick={() => onStart(d)}>
            {i === 0 ? `New ${d}` : DIFFICULTY_LABELS[d]}
          </Button>
        ))}
      </div>
    </Sheet>
  );
}

/** Asks before a new game throws away one under way (owner's yes, 2026-12-04). */
export function ConfirmNewGameSheet({
  pending,
  onConfirm,
  onCancel,
}: {
  pending: Difficulty | null;
  onConfirm: (difficulty: Difficulty) => void;
  onCancel: () => void;
}) {
  return (
    <Sheet
      open={pending !== null}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
      title={pending ? `Start a new ${pending} game?` : ''}
      description="This one will be lost."
      closeLabel="Keep playing"
    >
      <div className="grid grid-cols-[2fr_1fr] gap-2">
        <Button size="lg" onClick={() => pending && onConfirm(pending)}>
          Start new game
        </Button>
        <Button size="lg" variant="outline" onClick={onCancel}>
          Keep playing
        </Button>
      </div>
    </Sheet>
  );
}

/** Ripples, like a stone dropped in raked sand: the solved moment only. Static. */
function Ripples() {
  return (
    <div className="flex size-60 items-center justify-center rounded-full bg-[repeating-radial-gradient(circle_at_50%_50%,transparent_0_13px,color-mix(in_srgb,var(--moss)_16%,transparent)_13px_14px)] mask-[radial-gradient(circle,black_40%,transparent_72%)]">
      <div className="size-4.5 rounded-full bg-moss" />
    </div>
  );
}

/** The solved sheet: the numbers, then the next game. */
export function SolvedSheet({
  open,
  onOpenChange,
  difficulty,
  time,
  mistakes,
  hints,
  isBest,
  onStart,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  difficulty: Difficulty;
  time: number;
  mistakes: number;
  hints: number;
  isBest: boolean;
  onStart: (difficulty: Difficulty) => void;
}) {
  const stats = [
    ['Time', formatClock(time)],
    ['Mistakes', String(mistakes)],
    ['Hints', String(hints)],
  ] as const;
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Solved."
      titleSize="lg"
      description={`${DIFFICULTY_LABELS[difficulty]}${isBest ? ' · your best on this device' : ''}`}
      above={<Ripples />}
    >
      <dl className="m-0 grid grid-cols-3 border-y border-line">
        {stats.map(([term, value]) => (
          <div key={term} className="flex flex-col gap-0.5 py-3">
            <dt className="text-xs text-ink-muted">{term}</dt>
            <dd className="m-0 font-display text-2xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {/* The database refuses times under ten seconds, so there is nothing to post. */}
      {time >= 10 && <PostScoreForm difficulty={difficulty} time={time} mistakes={mistakes} hints={hints} />}
      <div className="flex items-center justify-between gap-2">
        <Button variant="text" className="-ml-3 text-moss decoration-moss" onClick={() => onStart(difficulty)}>
          Play {difficulty} again
        </Button>
        <span className="flex gap-1">
          {DIFFICULTIES.filter((d) => d !== difficulty).map((d) => (
            <Button key={d} variant="text" onClick={() => onStart(d)}>
              {DIFFICULTY_LABELS[d]}
            </Button>
          ))}
        </span>
      </div>
    </Sheet>
  );
}
