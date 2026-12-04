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

## Nickname — device storage key `sudoku-nickname`

The name last posted to the online leaderboard, offered again next time. Parsed with
`nicknameSchema`; anything else reads as no name.

## Online score — `sudoku_scores` (Supabase, the shared arcade project)

Written 2026-12-04 as `supabase/migrations/20261204180000_sudoku_scores.sql`; **not applied
yet** (each apply is the owner's go). Zod side: `src/games/sudoku/schemas/online-score.ts`.

| Column | Type | Rule |
| --- | --- | --- |
| `id` | bigint identity | |
| `user_id` | uuid → `auth.users` | defaults to `auth.uid()`; the anonymous player, later the same user upgraded to a Tinker Arcade account; deleting the user deletes their scores |
| `difficulty` | text | `easy`, `medium` or `hard` |
| `nickname` | text | 1 to 20 letters, numbers, spaces, `.`, `_`, `-`; no edge spaces |
| `time_seconds` | integer | 10 to 86 400 |
| `mistakes` | integer | 0 to 1000 |
| `hints_used` | integer | 0 to 5 |
| `created_at` | timestamptz | `now()` |

**Invariants, held by the database:**

- A player inserts only rows for themselves (`user_id = auth.uid()`), and only the five score
  columns; nobody updates or deletes through the API; `anon` has no table access.
- At most 10 scores per player an hour (trigger `sudoku_scores_hourly_cap`, hint
  `sudoku_hourly_cap`).
- The public board is `sudoku_top_scores(difficulty, limit ≤ 50)`: each player's best time,
  fastest first, as rank, nickname, time and `is_you` — never a user id.
- Times come from the browser: an honour-system board.
