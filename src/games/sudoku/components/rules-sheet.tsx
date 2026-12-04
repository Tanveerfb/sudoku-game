'use client';

import { useState } from 'react';
import { Sheet } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { BrushStroke } from '@/components/brush-stroke';

const KEYS = [
  ['↑ ↓ ← →', 'Move the selection'],
  ['1 – 9', 'Enter a number'],
  ['Delete', 'Erase the selected cell'],
  ['N', 'Notes on or off'],
  ['Ctrl / ⌘ + Z', 'Undo the last move (3 a game)'],
] as const;

/** How to play, opened from a text button under the controls, in the sheet. */
export function RulesSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="text" className="-ml-3" onClick={() => setOpen(true)}>
        How to play
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="How to play">
        <div className="flex flex-col gap-3 text-sm leading-relaxed text-ink-muted">
          <p>
            Fill the grid so every <span className="text-ink">row</span>,{' '}
            <span className="text-ink">column</span> and <span className="text-ink">3×3 box</span> holds
            each number from 1 to 9 once.
          </p>
          <p>
            The bold numbers are clues and stay put. Pick a cell, then a number. A wrong number counts as
            a mistake and is underlined, but the game never ends early; undo takes it back.
          </p>
          <p>Notes mode pencils small numbers into a cell, to keep track of what could go there.</p>
        </div>
        <ul className="flex flex-col text-sm">
          {KEYS.map(([keys, what]) => (
            <li key={keys} className="relative flex items-center gap-4 py-2.5">
              <span className="w-28 flex-none font-medium text-ink">{keys}</span>
              <span className="text-ink-muted">{what}</span>
              <BrushStroke variant="separator" width={1.6} className="absolute inset-x-0 bottom-0 h-1 text-line" />
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
