# Sudoku — status

**This file is the snapshot only** (`project-rules.md` §DOCS), rewritten in place every
checkpoint. History lives in [`docs/log.md`](./log.md).

---

## Start here

**State:** on the fleet standard (v4.1.0) since 2026-12-04. `dev` holds the tidy-up: code in
`src/games/sudoku/`, Node 26, zod, 48 Vitest tests, the non-visual bugs fixed. Motif locked:
**Japandi — Ink and moss**, dark first; tokens in `src/styles/globals.css`, the app opens
dark, and the **component kit is designed and locked** (`docs/design/components/`). None of
the kit is built: the components still carry their old greys, so the look is mixed. Not
released: production (`master` @ `137ac27`) is still the June build.
**Next:** Open item 4 — build the locked kit, on the owner's say-so.
**Blocked on:** the owner for items 1, 3 and 4 (review of `dev`, Firebase setup, the go to
build).
**Don't trust:** generator timings are from Node on the PC, not a phone. Nothing was checked
in real phone engines (Android emulator, WebKit).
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
  `schemas/`, `data/` (device storage adapter), `stores/` (game, board UI, activity),
  `components/`. Shared: `src/components/` (ui kit, theme), `src/hooks/use-mounted.ts`,
  `src/lib/` (`cn`, `format-clock`).
- **Leaderboard:** device storage, best 5 per difficulty. `firebase` installed, not used yet.
- **Generator:** hard puzzles have 22–24 clues; over 100 runs in Node 26, median 115 ms,
  worst 246 ms.
- **Look:** Ink and moss tokens in `src/styles/globals.css` (incl. `brush`), Inter + Shippori
  Mincho via `next/font`, dark by default. The components themselves are still the old ones.
- **Designs (locked, not built):** motif mockup `docs/design/motif/`, component kit
  `docs/design/components/` (README lists each pick and its canvas); values and the kit table
  in `design-system.md`.
- **Gates:** `npm test`, `typecheck`, `lint`, `build` pass on Node 26.14;
  `.github/workflows/gates.yml` runs them on every push (green on `023deca`).
- **Fleet:** `project-rules.md`, `rules/`, `conventions.md` (2 exceptions), `decisions.md`,
  `design-system.md`, `components.md`, `data-model.md`, credential hook in `.githooks/`, skill
  copies in `.claude/`.

---

## Open items

1. **Owner review of `dev`** — the preview link is in the latest commit's Vercel status. Then
   `git CPR` releases it to `master`.
2. **Branch protection** — owner said "not now"; raise again at that first release.
3. **Firebase project `sudoku-game`** — create (owner's yes, 2026-12-04), Firestore in
   `australia-southeast1`, anonymous auth on, web config into `.env.local` and Vercel,
   `src/lib/env.ts`, `.env.example`, `environment.md`, `firestore.rules` (validated, deployed
   on his go, read back).
4. **Build the locked kit** (`design-system.md` → *Component kit*): the ink-brush board with
   cells as real labelled buttons, ink-rule keys, moss-slab buttons, the bottom sheet, paper
   slips, brushed tabs (with the confirm before switching games), the brushed header and
   lists, ensō empty states; the phone layout and credit from the locked mockup. Seen at
   390, 360 and desktop, then on the Android emulator and WebKit.
5. **The online leaderboard** on the built kit (nickname at a win, Firestore); `error.tsx`
   with it.
6. **AI features** — the owner wants some later; `ai-setup` then. Not this round.

---

## Verified this checkpoint, by measurement

- Gates at this checkpoint: see the latest `docs/log.md` entry (Node 26.14).
- Tokens in the built-in browser on `npm run dev`, 2026-12-04: a fresh load gets `html.dark`,
  body `#121412` / `#e9e6dc`, Inter; the New game button is moss `#8fb07a`; dialog titles in
  Shippori Mincho; theme-color `#121412`; 390 px has no sideways scroll.
- Every text-on-colour and boundary pair in `design-system.md` computed by script from the
  token hexes (text ≥ 5.13:1, boundaries ≥ 3.01:1).
- Game behaviour (save, undo after a hint, win, continue dialog) seen working in the browser
  earlier the same day, before the tokens; nothing in the game logic changed since.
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

The domain is well covered by tests; the store and pages were checked by hand in one desktop
browser and at 390 px. Not checked: real phone engines, the light theme on the new tokens,
the service worker in a production build. The component designs are judged on canvases only;
nothing of the kit has met real content yet — check the brushed board at 360 px first when
building it.

---

*The session log is [`docs/log.md`](./log.md), newest first.*
