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

**Read `rules/options/ai.md` before any work on an AI feature** — never act on memory of it.

## Project identity

- **Name**: Sudoku
- **Type**: a classic Sudoku game in the browser — three difficulties, notes, hints, undo,
  offline play, a leaderboard. One of the owner's small games; joins **Tinker Arcade** later
  (`E:\Projects\project-plans\plans\tinker-arcade\README.md`), not this round.
- **Repo**: `Tanveerfb/sudoku-game` (public), branches `master` and `dev`
- **Deploys**: **multi-branch** — work on `dev` (Vercel builds a preview of each push);
  `master` auto-deploys to production, https://sudoku-game-ruddy-ten.vercel.app (Vercel team
  `tinker-together`, project `sudoku-game`; seen in the commit status, 2026-12-04). `master` changes only on `git CPR`, which **fast-forwards** it to `dev`
  (`git push origin dev:master`; no merge commit, no squash; owner, 2026-12-04). Protected:
  no force pushes, no deletion (owner, 2026-12-04).
- **Rules**: app, ui, node, web · Options: credit, no-firebase, ai, no-trello, no-sqlite
- **Area files**: none · **Map**: not yet
- **Trello board**: none
- **Motif**: Japandi — Ink and moss, dark first (`design-system.md`; locked mockup
  `docs/design/motif/`, 2026-12-04). Binding on every visual change
- **Studio credit**: yes — Tinker Together ("Built by Tinker Together"), a small muted link
  in the page footer, as in the locked mockup (§CREDIT); built 2026-12-04 (`src/app/layout.tsx`)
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
Brainstack); §FORMS / §SECURITY (scores written from the browser under Supabase row-level
security, static export kept); §OWNER (locked designs kept as Design-canvas source in
`docs/design/`, proposed as fleet-standards#52). All 2026-12-04, in `conventions.md`.

## Working agreement

Everything in the files imported above applies and is **not repeated here**.

- **The owner reviews on his phone.** Mockups are published as Artifacts as well as kept in
  `public/_mockups/`, desktop and 390px from the same draft.
- **Report to the studio manager session** when a piece is ready for review: what changed,
  the commit, the preview link.

**Frozen files:** none (owner, 2026-12-04). Frozen means raise it and get a yes, not never
touch.

## Commands

npm (§NPM — an existing project keeps its manager). Node 26 is pinned in `.nvmrc` and
`engines`; fnm switches on `cd` once the shell runs `fnm env --use-on-cd`.

```bash
npm run dev            # http://localhost:3000; the service worker is unregistered in dev
npm test               # vitest run — src/**/*.test.ts
npm run typecheck      # tsc --noEmit
npm run lint           # eslint, with the kebab-case file rule
npm run build          # static export to out/ — verify after changes
```

CI runs the same four on every push (`.github/workflows/gates.yml`).

**Shells on this PC:** in Git Bash, `cd` into the repo fails with an fnm error; use absolute
paths or PowerShell after `fnm env --shell powershell | Out-String | Invoke-Expression`.
Vitest's output does not come back through the PowerShell tool: run it from Git Bash with
Node 26 first on `PATH` (`node node_modules/vitest/vitest.mjs run --root <repo>`).

**Lint does not prove the build: before a checkpoint, run `npm run build`.**

## Technology

Verified against `package.json` and `node_modules`, **2026-12-04**.

| | |
| --- | --- |
| Next.js | 16.2.9, App Router, `output: 'export'` (static) |
| React / TypeScript | 19.2.4 / 5, strict |
| Node | 26 (`.nvmrc`, `engines`); built and tested on 26.14 |
| Styling | Tailwind v4 (CSS-first), Ink and moss tokens in `src/styles/globals.css`, shadcn on Base UI, `next-themes` (dark default), Inter + Shippori Mincho |
| State | zustand 5: `sudoku-store` (the game), `board-ui-store`, `activity-store` |
| Validation | zod 4 (`src/games/sudoku/schemas/`) |
| Tests | Vitest 5 (`src/**/*.test.ts`) |
| Data | through `src/games/sudoku/data/`: device storage, and `@supabase/supabase-js` 2 for the online leaderboard (the shared arcade project; `environment.md`, `supabase/migrations/`) |
| Offline | `public/sw.js`, registered in production only |
| Hosting | Vercel; headers in `vercel.json` (static export ignores `next.config` headers) |

## Architecture — the patterns that are load-bearing here

- **The puzzle has one solution, and correctness is checked against it.** `generatePuzzle`
  removes clues only while `countSolutions` stays 1, and an entry is a mistake when it differs
  from `solution`, not only when it breaks a rule. Weaken the uniqueness check and correct
  entries start counting as mistakes.
- **Game rules live in `domain/game.ts`, as pure transitions** (`placeNumber`, `takeHint`,
  `undoMove`…). The store only applies them, saves through the adapter and announces the
  result. A rule written in the store or a component escapes the tests.
- **A hint is permanent**: `takeHint` writes it into every undo snapshot too. Undo without
  that loses the hinted number while the hint stays spent (the June build's bug).
- **The save is cleared on a win.** Leave a solved board saved and it comes back as
  "Continue your game?" and can be scored again.

## Things to avoid

- **Naming a non-hook function `use…`** (the old `useHint`): the React lint rule then treats
  it as a hook and fails where it is called from a click handler.
- **`setState` in an effect to read the browser after hydration** — lint rejects it. Use
  `useMounted()` (`src/hooks/use-mounted.ts`) and derive the value.
- **A Supabase migration without `_sudoku_` in its name** — `.gitignore` tracks only
  `*_sudoku_*.sql`, so it would never reach git. The other repos' migrations that `migration
  fetch --remote` copies in stay on disk, untracked: this repo is public, the project shared
  (`environment.md` has the CLI's traps).
- **A cache-first service worker for pages.** `public/sw.js` is network-first for pages and
  cache-first only for `/_next/static/`; bump `CACHE` if the cached set changes shape.

## Known non-blocking issues

- `npm ci` warns that 2 packages' install scripts (`sharp`, `unrs-resolver`) are not covered
  by `allowScripts`. The build passes without them.
