# Sudoku — status

**This file is the snapshot only** (`project-rules.md` §DOCS), rewritten in place every
checkpoint. History lives in [`docs/log.md`](./log.md).

---

## Start here

**State:** adopted onto the fleet standard (v4.1.0) on `dev`, 2026-12-04: rules, conventions,
decisions, this file. **No code changed yet.** Production (`master` @ `137ac27`) is the June
build with the bugs listed below.
**Next:** Open item 1 — move the code into `src/` (game module `src/games/sudoku/`), kebab-case
the files, pin Node 26, then the domain tests.
**Blocked on:** nothing for items 1–5. Item 6 (Firebase project) runs now on the owner's yes
already given; items 8–9 need mockups he approves.
**Don't trust:** the generator timings below come from 30 runs per difficulty in Node, not a
phone.
**Live:** the owner reviews on his phone; mockups go up as Artifacts. A studio-manager session
checks each piece before he does.

> **Things that will save a session:** in Git Bash on this PC, `cd` into the repo can fail
> with an fnm "environment variables" error — use `git -C <path>`, or PowerShell with
> `fnm env --shell powershell | Out-String | Invoke-Expression` first. The live site's service
> worker serves the old build first: hard-reload or clear site data before judging a deploy.

---

## What this project is

A Sudoku game for the browser by Tanveer (Tinker Together), built with Next.js as a static
site: easy, medium and hard puzzles with a unique solution, notes, hints, three undos, a
mistake counter, light and dark themes, offline play through a service worker, and a
leaderboard. It will join Tinker Arcade, the owner's planned app for all his games.

---

## Current state

- Code at the root: `app/` (`page.tsx` the game, `leaderboard/page.tsx`), `components/` (7 game
  components + `ui/` shadcn kit), `lib/sudoku.ts` (generator, solver, mistake reasons),
  `lib/storage.ts` (`localStorage`), `store/sudokuStore.ts` (zustand), `public/sw.js`,
  `public/manifest.json`.
- Leaderboard: `localStorage`, top 5 per difficulty, this device only. `firebase` installed,
  unused.
- Fleet documents: `project-rules.md`, `rules/` (app, ui, node, web, options/firebase,
  options/ai), `conventions.md`, `decisions.md`, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`.

---

## Open items

1. **Move to `src/` and the game module** — `git mv` into `src/app`, `src/components`,
   `src/games/sudoku/{domain,data,schemas,stores,components}`, kebab-case names, `@/*` →
   `./src/*`, `check-file` lint rule. No behaviour change.
2. **Node 26, zod, vitest, `@types/node`** — `engines`, `.nvmrc`, `test` and `typecheck`
   scripts; tests for the generator (unique solution, clue counts), `isValidMove`,
   `explainMistake`, and the schemas.
3. **Bugs, no visual change** (each restores intended behaviour):
   - A won game comes back as "Continue your game?" after reload, and finishing it again adds
     a second leaderboard entry — the winning move doesn't clear the save.
   - Closing the continue dialog (X / Esc) leaves a blank board with no game.
   - Undo after a hint erases the hinted number; the hint stays spent.
   - Service worker is cache-first for `/` under a fixed cache name: returning players never
     get a new build.
   - Hard puzzles: up to ~1.5 s freeze (median 67 ms) and some come out with 28 clues, same as
     medium.
   - The font is Times New Roman: `--font-sans` points at itself.
   - Timer saved only on moves; reload rewinds it. Number pad works while paused.
   - The 4 lint errors.
4. **Data and store** — adapter in `src/games/sudoku/data/`, zod at every read, store split
   into game data and UI state.
5. **Repo hygiene** — remove the 27 committed `.playwright-mcp/` logs and ignore the folder;
   `.gitignore` gets `.secrets/` and `!.env.example`; security headers in `vercel.json`;
   `gates.yml`; real README.
6. **Firebase project `sudoku-game`** — create it (owner's yes, 2026-12-04), Firestore in
   `australia-southeast1`, anonymous auth on, web app config into `.env.local` and Vercel,
   `firestore.rules` (deploy on his go), `environment.md`, `data-model.md`.
7. **Online leaderboard** — nickname at win, post or skip, leaderboard page reading Firestore
   with loading, error and empty states. Needs the mockup in item 8.
8. **Motif and mockups** — run `design-motif`; then mockups (desktop + 390px, as Artifacts) for
   the phone layout (35 px number keys, 7 px notes, keyboard hint shown on phones, spare
   space), the nickname prompt, the online leaderboard and the studio credit.
9. **Accessibility** — board cells as focusable, labelled controls.

---

## Verified this checkpoint, by measurement

- No credential in the tree or git history — `grep` for key, token, secret, password,
  `AIza`, private-key patterns, 2026-12-04.
- `npx tsc --noEmit` clean; `npm run build` passes (3 static routes); `npx eslint .` 4 errors
  — run 2026-12-04 on Node 24.21.
- Each bug in item 3 except the timer and pad ones was reproduced on the live site in the
  built-in browser, 2026-12-04; those two are read from the code.
- Hard generation: 30 runs in Node 24, median 67 ms, max 1,566 ms, clues 22–28.
- 390 px: no sideways scroll; cells 39 px, number keys 35 px; page scrolls ~57 px.

---

## Assumed, not verified

- That Vercel deploys `master` to production automatically: inferred from the live site
  matching `master`; the Vercel project was not opened (its MCP needs signing in).

---

## Confidence and gaps

Code reading and live checks are solid for the list above. Not checked: real phone engines
(Android Chrome emulator, WebKit), dark-mode contrast, the leaderboard page beyond its empty
state.

---

*The session log is [`docs/log.md`](./log.md), newest first.*
