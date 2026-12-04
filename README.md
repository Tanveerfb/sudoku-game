# Sudoku

A classic Sudoku game for the browser. Play it at
**https://sudoku-game-ruddy-ten.vercel.app**.

- Easy, medium and hard puzzles, each with exactly one solution
- Notes (pencil marks), hints (5 / 3 / 1 by difficulty) and three undos per game
- Wrong entries are counted as mistakes, with the reason — never game over
- Dark by default, with a light theme; full keyboard play (arrows, 1–9, Delete, N for notes, Ctrl+Z)
- Plays offline once loaded, and picks up an unfinished game after a reload
- An online leaderboard under a nickname, no account needed, beside your best times on this
  device (the online part goes live once its database is set up)

Built by [Tinker Together](https://tinkertogether.studio). It will join Tinker Arcade, a
home for the studio's games.

## Running it

Needs Node 26 (`.nvmrc`) and npm. For the online leaderboard, copy `.env.example` to
`.env.local` and fill in the two public Supabase values (`environment.md`); without them the
game plays as before and the online board says it couldn't load.

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # Vitest: puzzle logic and schemas
npm run typecheck
npm run lint
npm run build      # static export to out/
```

The service worker registers in production builds only.

## How it is put together

- **Next.js 16** (App Router) as a static export, **React 19**, **TypeScript** strict,
  **Tailwind v4**, components on **shadcn / Base UI**, state in **zustand**, data checked with
  **zod**.
- Everything that belongs to the game sits in `src/games/sudoku/`:
  - `domain/` — pure logic: the board rules, a bit-mask solver, the generator (clues are
    removed only while the solution stays unique), the game's moves, ranking
  - `schemas/` — zod schemas for the saved game and scores
  - `data/` — the one place that reads and writes storage: the device, and Supabase for the
    online leaderboard (its table and rules are in `supabase/migrations/`)
  - `stores/` — the game, and the interface state beside it
  - `components/` — the board, number pad, controls and dialogs
- `src/app/` holds the two pages; `src/components/` the pieces another game could share.

Working rules for contributors and coding agents are in [`CLAUDE.md`](./CLAUDE.md), with the
project's choices in [`conventions.md`](./conventions.md) and
[`decisions.md`](./decisions.md).
