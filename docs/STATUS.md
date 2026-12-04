# Sudoku — status

**This file is the snapshot only** (`project-rules.md` §DOCS), rewritten in place every
checkpoint. History lives in [`docs/log.md`](./log.md).

---

## Start here

**State:** on the fleet standard (v4.1.0) since 2026-12-04. `dev` holds the tidy-up (code in
`src/games/sudoku/`, Node 26, zod, 58 Vitest tests, the non-visual bugs fixed), the **built
Ink and moss kit**, and the **online leaderboard, live on the shared Supabase project**
(Brainstack's, the manager's call under the owner's delegation): anonymous sign-in on, the
`sudoku_scores` migration applied, both public keys in `.env.local` and Vercel (Production and
Preview). Firebase removed. **Released 2026-12-04** on the owner's `git CPR`: `master`
fast-forwarded to `dev` (the release method from now on), `master` protected. The manager's
audit of the live steps passed.
**Next:** finish checking the kit (Open item 4): motion on film, Android emulator and WebKit.
**Blocked on:** nothing.
**Don't trust:** the kit's motion has not been seen on film; nothing was checked in real
phone engines (Android emulator, WebKit); the hourly score cap has never fired; generator
timings are from Node on the PC.
**Live:** the owner reviews on his phone; mockups go up as Artifacts. A studio-manager session
checks each piece before he does. Returning visitors may get the June build from its old
service worker until a hard reload.

> **Things that will save a session:** in Git Bash on this PC, `cd` into the repo fails with
> an fnm error — use absolute paths, or PowerShell after `fnm env --shell powershell |
> Out-String | Invoke-Expression`. Vitest prints nothing through the PowerShell tool; run it
> from Git Bash with Node 26 first on `PATH`. The live site's old service worker serves the
> June build first: hard-reload or clear site data before judging a deploy. The built-in
> browser pane cannot register the service worker: check offline behaviour in Playwright or a
> real browser.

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
- **Leaderboard:** online top ten per difficulty from `sudoku_top_scores`, then this device's
  best 5 as a best-time card and a brushed list. `supabase/migrations/20261204180000_sudoku_scores.sql`
  (applied 2026-12-04) holds the table, RLS, checks, hourly cap and the read function
  (`data-model.md`); Brainstack's two applied migrations sit beside it on disk, fetched, never
  edited, and untracked (gitignored: this repo is public).
  `environment.md` lists the two public variables, set. The table is empty: the test row was
  deleted on the owner's go.
- **Generator:** hard puzzles have 22–24 clues; over 100 runs in Node 26, median 115 ms,
  worst 246 ms.
- **Look:** Ink and moss throughout — tokens in `src/styles/globals.css` (with depth and
  motion tokens added in the build), Inter + Shippori Mincho, dark by default.
- **Designs (locked, built):** motif mockup `docs/design/motif/`, component kit
  `docs/design/components/`; values, the kit table and what the build had to decide in
  `design-system.md` and `decisions.md`. Every component is built.
- **Gates:** `npm test`, `typecheck`, `lint`, `build` pass on Node 26.14;
  `.github/workflows/gates.yml` runs them on every push (green through `32271f7`, per the
  manager's audit).
- **Fleet:** `project-rules.md`, `rules/`, `conventions.md` (3 exceptions; the third, canvas
  source as the locked record, proposed as fleet-standards#52), `decisions.md`,
  `design-system.md`, `components.md`, `data-model.md`, credential hook in `.githooks/`, skill
  copies in `.claude/`.

---

## Open items

1. **A real post on production** — the live site was checked after the release (below), but
   no time was posted there; the first player's post is the proof.
2. **Release method: settled** — `git CPR` fast-forwards `master` to `dev`; `master` is
   protected (no force pushes, no deletion).
3. **Online leaderboard: live since 2026-12-04**, each step on the owner's go, audited by the
   studio manager. Left: the hourly cap, not yet exercised. Every later migration: `migration fetch --remote` first (the copies stay
   local and untracked), a version no other repo has used, and `_sudoku_` in its name.
4. **Finish checking the kit:** film its motion (sheet, slips, press, loading fade); run it on
   the Android emulator and WebKit; the owner's eye on the derived light-theme lift and scrim.
5. **AI features** — the owner wants some later; `ai-setup` then. Not this round.

---

## Verified this checkpoint, by measurement

- **Production after the release** (`master` @ `bc791b4`, Vercel Ready, `gates` green on
  `master`): with the old worker cleared, the leaderboard shows the new build and the online
  board's empty state (Supabase reached; no error); a June-build device score carried over. In
  Playwright's Chromium the new worker registers, activates and controls the page. In the
  built-in browser pane registration fails ("An unknown error occurred when fetching the
  script") while a plain fetch of `/sw.js` answers 200: the pane's limit, not the site's.
- Gates, Node 26.14, at the release checkpoint: `vitest run` 58 passed; `tsc --noEmit`,
  `eslint`, `npm run build` exit 0.
- **The online leaderboard, live**, local `npm run dev` with the real keys: a win posted "Test
  fox" at 0:45 ("Posted as Test fox."), the leaderboard listed it first with "you", no console
  errors. Read back from the database (`db query --read-only`): RLS on, the two policies,
  `authenticated` may insert only the five score columns and select, `anon` nothing;
  `sudoku_top_scores` security definer with an empty search path, callable by both roles; the
  cap function callable by neither; the trigger present; `keepalive` closed to both. As the
  anonymous player over REST: update, delete and a forged `user_id` refused (403), a 3-second
  time refused by its check, a raw read returns only the player's own row, `keepalive` 403,
  Brainstack's tables empty. Supabase advisors: warnings only, all expected (the public read
  function; own-row policies reachable by anonymous users), plus Brainstack's leaked-password
  protection off (not Sudoku's). **Not seen:** the hourly cap; two players' rows side by side.
- Earlier, with no keys: the error state with Try again, the nickname refusing `<fox>`, a
  failed post's message.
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
