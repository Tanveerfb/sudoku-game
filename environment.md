# Environment — Sudoku

Every environment variable and external account, with who owns it (`project-rules.md`
§DOCS, §SECURITY). **Names only, never values.** Maintained by whoever adds or removes a
variable or account, in the same commit. Written 2026-12-04, when the first variables arrived.

## Accounts

| Account | What | Owner |
| --- | --- | --- |
| GitHub | `Tanveerfb/sudoku-game` (public) | tanveerfb |
| Vercel | team `tinker-together`, project `sudoku-game`; `master` → production, `dev` → preview | tanveerfb |
| Supabase | **the shared arcade project**: Brainstack's, ref `gnzqfztfqfvoggtzried`, region ap-southeast-2 (Sydney), org "Tanveerfb's Org", free plan. Sudoku's objects are prefixed `sudoku_`. Brainstack's own record of it: `E:\Projects\brainstack\environment.md` | tanveerfb |

## Variables

The site is a static export: the browser needs two public values and nothing else. **There is
no secret key in this project** and none is planned (scores are written by the browser under
row-level security; `conventions.md`).

| Variable | Where | What | Set by |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local`, Vercel (Production and Preview) | the shared project's URL | the Supabase CLI, on the owner's go |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local`, Vercel (Production and Preview) | Supabase publishable key (`sb_publishable_…`): browser-safe; RLS guards the data | the Supabase CLI, on the owner's go |

`src/lib/env.ts` parses both with zod on first use and names any that is missing. A fresh clone
copies `.env.example` to `.env.local`.

**Not set yet** (2026-12-04): neither variable exists in `.env.local` or Vercel. Until they do,
the online leaderboard shows "Couldn't load the leaderboard" and posting a time fails with its
message; the game and the device's own times work as before.

## Tools this project needs on a machine

- Node 26 (`.nvmrc`), npm.
- The Supabase CLI for migrations. This project has no copy of its own yet; on this PC it was
  run from Brainstack's install (`E:\Projects\brainstack\node_modules\.bin\supabase.cmd`,
  v3.2.0). Whether Sudoku takes the CLI as a dev dependency is decided with the migration
  history question (`docs/STATUS.md`).
