'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { BrushedInput } from '@/components/ui/brushed-input';
import { Button } from '@/components/ui/button';
import { onlineScores, OnlineScoresError, sudokuData } from '@/games/sudoku/data';
import { NICKNAME_MAX, nicknameSchema } from '@/games/sudoku/schemas/online-score';
import type { Difficulty } from '@/games/sudoku/schemas/difficulty';

type PostState =
  | { status: 'idle'; nickname: string }
  | { status: 'invalid'; nickname: string; message: string }
  | { status: 'failed'; nickname: string; message: string }
  | { status: 'posted'; nickname: string };

function SubmitButton({ retry }: { retry: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" loading={pending}>
      {pending ? 'Posting…' : retry ? 'Try again' : 'Post my time'}
    </Button>
  );
}

/**
 * Post a solved game to the online leaderboard under a nickname (remembered on this device),
 * or skip. The browser posts as its anonymous player (conventions.md, §FORMS/§SECURITY).
 */
export function PostScoreForm({
  difficulty,
  time,
  mistakes,
  hints,
}: {
  difficulty: Difficulty;
  time: number;
  mistakes: number;
  hints: number;
}) {
  const [skipped, setSkipped] = useState(false);
  const [state, post] = useActionState<PostState, FormData>(
    async (_prev, form) => {
      const raw = String(form.get('nickname') ?? '');
      const parsed = nicknameSchema.safeParse(raw);
      if (!parsed.success) {
        return { status: 'invalid', nickname: raw, message: parsed.error.issues[0]?.message ?? 'Check the name.' };
      }
      try {
        await onlineScores.postScore({
          difficulty,
          nickname: parsed.data,
          timeSeconds: time,
          mistakes,
          hintsUsed: hints,
        });
        sudokuData.saveNickname(parsed.data);
        return { status: 'posted', nickname: parsed.data };
      } catch (error) {
        const message =
          error instanceof OnlineScoresError
            ? `Your time wasn’t posted. ${error.message} It’s still saved on this device.`
            : 'Your time wasn’t posted. It’s still saved on this device.';
        return { status: 'failed', nickname: parsed.data, message };
      }
    },
    { status: 'idle', nickname: sudokuData.loadNickname() ?? '' }
  );

  if (skipped) return null;

  if (state.status === 'posted') {
    return (
      <p role="status" className="text-sm text-ink-muted">
        Posted as <span className="font-medium text-ink">{state.nickname}</span>.
      </p>
    );
  }

  const error = state.status === 'invalid' || state.status === 'failed' ? state.message : null;

  return (
    <form action={post} className="flex flex-col gap-2.5">
      <BrushedInput
        label="Nickname for the leaderboard"
        name="nickname"
        defaultValue={state.nickname}
        maxLength={NICKNAME_MAX}
        help="Shown next to your time. Remembered on this device."
        error={error}
        autoComplete="nickname"
      />
      {/* TODO: offer to link a Tinker Arcade account beside the nickname, once the arcade has accounts. */}
      <div className="mt-1 grid grid-cols-[2fr_1fr] gap-2">
        <SubmitButton retry={state.status === 'failed'} />
        <Button type="button" size="lg" variant="outline" onClick={() => setSkipped(true)}>
          Skip
        </Button>
      </div>
    </form>
  );
}
