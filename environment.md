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
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local`, Vercel (Production and Preview) | the shared project's URL | the owner's go, 2026-12-04 (`vercel env add`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local`, Vercel (Production and Preview) | Supabase publishable key (`sb_publishable_…`, the project's `default` one): browser-safe; RLS guards the data | the owner's go, 2026-12-04 (`vercel env add`) |
| `VERCEL_OIDC_TOKEN` | `.env.local` only | short-lived token `vercel link` writes; the app does not read it | the Vercel CLI |

`src/lib/env.ts` parses the two public values with zod on first use and names any that is
missing. A fresh clone copies `.env.example` to `.env.local`, or runs `vercel env pull`.
Without them the online leaderboard shows "Couldn't load the leaderboard" and posting fails
with its message; the game and the device's own times still work.

**Get the publishable key without reading the secret one:** `supabase projects api-keys`
prints every key, the secret included; filter its JSON output to `type: publishable` before
anything reaches the screen.

## Tools this project needs on a machine

- Node 26 (`.nvmrc`), npm.
- The Supabase CLI for migrations. This project has no copy of its own yet; on this PC it was
  run from Brainstack's install (`E:\Projects\brainstack\node_modules\.bin\supabase.cmd`,
  v3.2.0), with `--workdir E:\Projects\sudoku-game`. This repo is linked
  (`supabase/.temp/`, gitignored). Remote commands need `--remote`; read-only queries need
  `--read-only` (`db query`), or the CLI refuses in agent mode. Before every `db push`, run
  `migration fetch --remote` (`decisions.md`). Other repos' migrations it fetches stay on
  disk, gitignored; only `*_sudoku_*.sql` is tracked. A fresh clone has none: fetch first.
- The Vercel CLI, signed in; this repo is linked (`.vercel/`, gitignored).
