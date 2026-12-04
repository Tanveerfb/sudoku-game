# Sudoku — status

**This file is the snapshot only** (`project-rules.md` §DOCS), rewritten in place every
checkpoint. History lives in [`docs/log.md`](./log.md).

---

## Start here

**State:** on the fleet standard (v4.1.0) since 2026-12-04. `dev` holds the tidy-up (code in
`src/games/sudoku/`, Node 26, zod, 58 Vitest tests, the non-visual bugs fixed), the **built
Ink and moss kit**, and the **online leaderboard built but not live**: Supabase (the shared
Brainstack project, the manager's call under the owner's delegation), anonymous players,
nickname at a win, the top ten per difficulty; the migration written, not applied; no keys
set. Firebase removed. Not released: production (`master` @ `137ac27`) is still the June
build.
**Next:** the live steps, each on the owner's go, in order (Open item 3).
**Blocked on:** the Brainstack `keepalive` fix (owner chose to fix it first; it is applied
from Brainstack's repo, routed through the studio manager); then the owner's go for turning on
anonymous sign-in, applying the migration, setting the keys; and his review and `git CPR`.
**Don't trust:** the kit's motion has not been seen on film; nothing was checked in real
phone engines (Android emulator, WebKit); generator timings are from Node on the PC.
**Live:** the owner reviews on his phone; mockups go up as Artifacts. A studio-manager session
checks each piece before he does.

> **Things that will save a session:** in Git Bash on this PC, `cd` into the repo fails with
> an fnm error — use absolute paths, or PowerShell after `fnm env --shell powershell |
> Out-String | Invoke-Expression`. Vitest prints nothing through the PowerShell tool; run it
> from Git Bash with Node 26 first on `PATH`. The live site's old service worker serves the
> June build first: hard-reload or clear site data before judging a deploy.

---

## What this project is

A Sudoku game for the browser by Tanveer (Tinker Together), built with Next.js as a static
site: easy, medium and hard puzzles with a unique solution, notes, hints, three undos, a
mistake counter, light and dark themes, offline play through a service worker, and a
leaderboard. It will join Tinker Arcade, the owner's planned app for all his games.

---

## Current state

- **Code** (`dev`): pages in `src/app/` (`page.tsx`, `leaderboard/page.tsx`); the game in
  `src/games/sudoku/` — `domain/` (board, solver, generator, game, leaderboard; all tested),
  `schemas/`, `data/` (device storage and the Supabase adapter), `stores/` (game, board UI,
  activity), `components/`. Shared: `src/components/` (the kit), `src/hooks/use-mounted.ts`,
  `src/lib/` (`cn`, `format-clock`, `env`, `supabase`). Registry: `components.md`.
- **Leaderboard:** online top ten per difficulty from `sudoku_top_scores` (shows its error
  state until the keys and the migration exist), then this device's best 5 as a best-time card
  and a brushed list. `supabase/migrations/20261204120000_sudoku_scores.sql` holds the table,
  RLS, checks, hourly cap and the read function (`data-model.md`). `environment.md` lists the
  two public variables, not set yet.
- **Generator:** hard puzzles have 22–24 clues; over 100 runs in Node 26, median 115 ms,
  worst 246 ms.
- **Look:** Ink and moss throughout — tokens in `src/styles/globals.css` (with depth and
  motion tokens added in the build), Inter + Shippori Mincho, dark by default.
- **Designs (locked, built):** motif mockup `docs/design/motif/`, component kit
  `docs/design/components/`; values, the kit table and what the build had to decide in
  `design-system.md` and `decisions.md`. Every component is built.
- **Gates:** `npm test`, `typecheck`, `lint`, `build` pass on Node 26.14;
  `.github/workflows/gates.yml` runs them on every push (green on `023deca`).
- **Fleet:** `project-rules.md`, `rules/`, `conventions.md` (3 exceptions; the third, canvas
  source as the locked record, proposed as fleet-standards#52), `decisions.md`,
  `design-system.md`, `components.md`, `data-model.md`, credential hook in `.githooks/`, skill
  copies in `.claude/`.

---

## Open items

1. **Owner review of `dev`** — the preview link is in the latest commit's Vercel status. Then
   `git CPR` releases it to `master`.
2. **Branch protection** — owner said "not now"; raise again at that first release.
3. **Take the online leaderboard live**, each step on the owner's go, in this order (the
   manager's conditions, `decisions.md`):
   1. **Brainstack's `keepalive` policy** fixed first (owner: "Fix it first") — exact SQL in
      the 2026-12-04 log entry; applied from Brainstack's repo by its session or the owner,
      never from here. Handed to the studio manager to route.
   2. **The shared migration history: settled** (owner: "Fetch before each push") — run
      `supabase migration fetch --remote` before every push; never edit the fetched copies.
   3. **Anonymous sign-in on** for the project (Supabase's rate limit left on).
   4. **Apply `20261204120000_sudoku_scores.sql`** with the CLI, `--dry-run` first; read the
      policies back.
   5. **The two public keys** into `.env.local` and Vercel (Production, Preview) by the CLI.
   6. See it on the `dev` preview: post a time, see it listed with "you".
4. **Finish checking the kit:** film its motion (sheet, slips, press, loading fade); run it on
   the Android emulator and WebKit; the owner's eye on the derived light-theme lift and scrim.
5. **AI features** — the owner wants some later; `ai-setup` then. Not this round.
6. **`rules/options/credit.md` is missing** though the *Rules* line declares `credit`; a
   `sync-standards` pass copies it.

---

## Verified this checkpoint, by measurement

- Gates, Node 26.14: `vitest run` 58 passed; `tsc --noEmit`, `eslint`, `npm run build` exit 0.
- The online leaderboard with no keys set, built-in browser at 390 px: the leaderboard shows
  "Couldn't load the leaderboard" with Try again and the device's best below; the solved sheet
  shows the nickname field, refuses `<fox>` with its message under the brushed line (turned
  `wrong`), and a valid name fails to post with "Your time wasn't posted… still saved on this
  device" and Try again. **Not seen:** a real post, the list with names, "you", the hourly cap —
  they need the live steps.
- The built kit in the built-in browser on `npm run dev`, 2026-12-04: desktop (board and
  3×3 pad side by side), 390 px and 360 px (no sideways scroll; cells 37.6 px at 390, keys
  52 px). Seen working: continue sheet (centred on desktop, bottom sheet on a phone; Escape
  continues), a wrong number wavy-underlined with its slip, a hint filling a cell with the moss
  dot and its slip, the ensō on the selection, the hint dot kept through a reload, a win
  opening the solved sheet with ripples and "your best on this device", the leaderboard's best
  card and the ensō empty state with its link, the light theme.
- Every text-on-colour and boundary pair in `design-system.md` computed by script from the
  token hexes (text ≥ 5.13:1, boundaries ≥ 3.01:1); the kit adds no new text pair.
- No credential in the tree or history; the pre-commit hook passed on every commit.

---

## Assumed, not verified

- The new service worker's update path on a returning browser (network-first pages): reasoned
  from the code; not run against a production build with an old worker installed.
- That Vercel deploys `master` to production automatically: inferred from the live site and
  the `tinker-together/sudoku-game` Vercel status on commits; the Vercel project itself was not
  opened.

---

## Confidence and gaps

The domain is well covered by tests; the kit was checked by hand in one desktop browser at
three widths. Not checked: real phone engines, the motion on film, swipe-down on a real touch
screen, the confirm sheet and the activity sheet by hand (both built from the same sheet the
continue and solved sheets proved), the service worker in a production build. Board cells are
37.6 px at 390 px, under the 44 px touch target — a 9×9 board can't reach it at that width.

---

*The session log is [`docs/log.md`](./log.md), newest first.*
