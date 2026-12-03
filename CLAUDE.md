# CLAUDE.md — Sudoku

Project-specific memory for Claude Code working in this repository.

**This file — with any area `CLAUDE.md` files in subfolders (`project-rules.md` §SCALE) — is
the only hand-written agent guidance in the repository**, for every coding agent, not only
Claude Code. A fact lives in exactly one of them: the most local file it applies to.
`AGENTS.md` and `GEMINI.md` exist only to point other agents here and never carry facts of
their own. **Read the Next.js guide in `node_modules/next/dist/docs/` before writing Next.js
code** — this version (16.2) differs from training data.

@project-rules.md
@rules/app.md
@rules/ui.md
@rules/node.md
@rules/web.md
@rules/options/firebase.md

**Read `rules/options/ai.md` before any work on an AI feature** — never act on memory of it.

## Project identity

- **Name**: Sudoku
- **Type**: a classic Sudoku game in the browser — three difficulties, notes, hints, undo,
  offline play, a leaderboard. One of the owner's small games; joins **Tinker Arcade** later
  (`E:\Projects\project-plans\plans\tinker-arcade\README.md`), not this round.
- **Repo**: `Tanveerfb/sudoku-game` (public), branches `master` and `dev`
- **Deploys**: **multi-branch** — work on `dev` (Vercel builds a preview of each push);
  `master` auto-deploys to production, https://sudoku-game-ruddy-ten.vercel.app (Vercel,
  tanveerfb's account). `master` changes only on `git CPR`. Not protected (owner: "not now",
  2026-12-04).
- **Rules**: app, ui, node, web · Options: credit, firebase, ai, no-trello, no-sqlite
- **Area files**: none · **Map**: not yet
- **Trello board**: none
- **Motif**: not chosen yet — run `design-motif` before any change to the look
- **Studio credit**: yes — Tinker Together ("Built by Tinker Together"), placement to be
  mocked up (§CREDIT)
- **Studio showcase**: not now — offered again after the first release
- **Hours**: logged under their own tag, not billed to Tinker Together

## Status

`docs/STATUS.md` is the living project record — current state, open items, and what is
verified versus assumed. **Read it first in a new session.** History is kept apart:
`docs/log.md` (the session log) and `docs/record/` (what the briefs used to say).

Two documents sit above this one:

- **`project-rules.md` and the files under `rules/`** — the fleet standard, imported above.
- **`conventions.md`** — what this project does differently, and **why each divergence was
  granted**. Where the fleet rules and `conventions.md` disagree, stop and ask.

`decisions.md` records why non-obvious choices were made. Append to it; never edit an entry.

**Exceptions granted so far:** §STRUCTURE (the game module `src/games/sudoku/`, like
Brainstack); §FORMS / §SECURITY / §FIREBASE (scores written from the browser under
Firestore rules, static export kept). Both 2026-12-04, in `conventions.md`.

## Working agreement

Everything in the files imported above applies and is **not repeated here**.

- **The owner reviews on his phone.** Mockups are published as Artifacts as well as kept in
  `public/_mockups/`, desktop and 390px from the same draft.
- **Report to the studio manager session** when a piece is ready for review: what changed,
  the commit, the preview link.

**Frozen files:** none (owner, 2026-12-04). Frozen means raise it and get a yes, not never
touch.

## Commands

npm (§NPM — an existing project keeps its manager). Node is pinned in `.nvmrc`; fnm switches
on `cd` once the shell runs `fnm env --use-on-cd`.

```bash
npm run dev            # http://localhost:3000; the service worker is unregistered in dev
npm run build          # static export to out/ — verify after changes
npm run lint           # eslint
npx tsc --noEmit       # typecheck
```

There is **no `test` or `typecheck` script yet**; this round adds them with Vitest.

**Lint does not prove the build: before a checkpoint, run `npm run build`.**

## Technology

Verified against `package.json` and `node_modules`, **2026-12-04**.

| | |
| --- | --- |
| Next.js | 16.2.9, App Router, `output: 'export'` (static) |
| React / TypeScript | 19.2.4 / 5, strict |
| Node | not pinned yet (built on 24.21); pinning to 26 this round |
| Styling | Tailwind v4 (CSS-first), shadcn on Base UI, `next-themes` |
| State | zustand 5, one store (`store/sudokuStore.ts`) |
| Data | `localStorage` (saved game, leaderboard). `firebase` 12 installed, not yet used |
| Offline | `public/sw.js`, registered in production only |
| Hosting | Vercel |

## Architecture — the patterns that are load-bearing here

- **The puzzle has one solution, and correctness is checked against it.** `generatePuzzle`
  removes clues only while `countSolutions` stays 1, and an entry is a mistake when it differs
  from `solution`, not only when it breaks a rule. Weaken the uniqueness check and correct
  entries start counting as mistakes.

## Things to avoid

- **`--font-sans: var(--font-sans)`** in `app/globals.css` points at itself, so the page falls
  back to Times New Roman (seen live 2026-12-04). Map it to `--font-geist-sans`.
- **`public/sw.js` is cache-first for `/` under a fixed cache name**: a returning player never
  sees a new deploy. Change the strategy or the cache name with every release.

## Known non-blocking issues

- `npm ci` warns that 4 packages' install scripts (`@firebase/util`, `protobufjs`, `sharp`,
  `unrs-resolver`) are not covered by `allowScripts`. The build passes without them.
