# Data model — Sudoku

Entities, where they live, and what must stay true. The zod schemas in
`src/games/sudoku/schemas/` are the definitions; this file says why. Verified against the code
2026-12-04.

## Saved game — `savedGameSchema`, device storage key `sudoku-save`

The game in progress, so a reload can continue it. One per device.

| Field | Meaning |
| --- | --- |
| `puzzle` | the clues, 9×9, 0 = empty |
| `solution` | the one solution |
| `board` | clues plus the player's entries |
| `notes` | 9×9×10 pencil marks (index 0 unused) |
| `difficulty` | `easy` · `medium` · `hard` |
| `mistakes`, `timer` (s), `hintsRemaining`, `hintsUsed` | counters; `hintsUsed` added 2026-12, defaults to 0 |
| `hinted` | the cells a hint filled, as `[row, column]` pairs (0–8); the board marks them. Added 2026-12, defaults to `[]`. A hint is permanent, so undo never removes an entry |

Invariants:

- **Written while playing, cleared on a win or a new game.** A solved board is never left
  saved; one written by the June 2026 build is cleared when found.
- The undo history is **not** saved: a continued game starts with fresh undos.
- The timer is written on every move, on pause, and every 5 seconds.
- A save that fails the schema reads as "no saved game", never as an error.

## Local score — `localScoreSchema`, device storage key `sudoku-leaderboard`

A finished game on this device's leaderboard: `difficulty`, `time` (s), `mistakes`,
`hintsUsed` (added 2026-12, defaults to 0), `date` (ISO).

- **Kept: the best 5 per difficulty**, ranked by time, then mistakes, then hints
  (`domain/leaderboard.ts`).
- Written once per win, by the store, when the game reports `won`.

## Planned — online score (Supabase)

Decided 2026-12-04, not built: a `sudoku_scores` table, inserted from the browser after an
anonymous sign-in, keyed to `auth.uid()` so a later Tinker Arcade account keeps the scores,
with a nickname of 1 to 20 characters. Insert only; no update or delete. Which Supabase
project is still being decided. Columns and policies are added here when it is built
(`conventions.md`, the §FORMS/§SECURITY exception).
