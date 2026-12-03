# Conventions — Sudoku

**What this file is:** the choices specific to this project, and every place it
**deliberately diverges from [`project-rules.md`](./project-rules.md)** and the files under
`rules/`.

**Audited against v4.1.0** (2026-12-04, at adoption). The audit walked the core,
`rules/app.md`, `ui.md`, `node.md`, `web.md` and `rules/options/firebase.md` against `master`
@ `137ac27`. No code was changed in the audit.

**What this file is not:** a copy of how to work in this repo. That is
[`CLAUDE.md`](./CLAUDE.md).

**Precedence.** `project-rules.md` §SCOPE: where the fleet rules and this file disagree, **stop
and ask.** The divergences below are already settled; anything not listed here follows the
fleet rules.

---

## Divergences from the standard — granted

*Each was raised, decided by the owner, and dated. Reasons live in
[`decisions.md`](./decisions.md).*

### §STRUCTURE — a game module under `src/games/sudoku/`. **Exception granted 2026-12-04.**

`rules/web.md` §STRUCTURE puts domain logic in `src/lib/domain/`, adapters in `src/lib/data/`,
schemas in `src/schemas/` and stores in `src/stores/`.

Sudoku keeps **everything that belongs to the game** in one module, the same shape as
Brainstack's `src/games/brainstack/`, so it can move into Tinker Arcade as a copy, not a
rewrite:

```
src/games/sudoku/
  domain/    pure logic: generator, solver, rules checks, mistake reasons
  data/      the game's data adapter (types + local-storage and Firestore implementations)
  schemas/   zod schemas for the saved game and the score
  stores/    the game's zustand stores
  components/  the game's own components
src/app/                 the pages
src/components/          pieces another game would share (header, theme toggle, ui kit)
src/lib/                 env, Firebase client, cn
```

Within the module the §STRUCTURE roles keep their names (`domain/`, `data/`, `schemas/`), and
every other rule applies inside it: no React or storage in `domain/`, every read and write
through the adapter (§DATA).

Not covered: the `@/` alias rule. `@/*` points at `./src/*`, as §STRUCTURE says.

### §FORMS, §SECURITY, §FIREBASE — scores are written from the browser, under Firestore rules. **Exception granted 2026-12-04.**

The standard wants every public write rate-limited per visitor by hashed IP (`rules/web.md`
§FORMS), anything a client can forge decided server-side (§SECURITY), and a public page never
fetching Firestore in a component (§FIREBASE).

Sudoku stays a **static export** (`output: 'export'`) and has no server. Instead:

- The browser signs in with **Firebase anonymous auth** and writes its score to Firestore with
  the client SDK. Each score carries the anonymous `uid`.
- **`firestore.rules` is the only control**: field names and types, a nickname length limit,
  bounds on time, mistakes and hints, `difficulty` from the enum, `uid == request.auth.uid`,
  and at most one score per browser per minute.
- The leaderboard page reads Firestore in the browser, with loading, error and empty states.

It stays that way because:

- The owner chose it (2026-12-04) over a server route that would check the solved grid and
  rate-limit by IP: no new server dependency, no service-account key, and offline play keeps
  working from a static build.
- The time is reported by the browser in both designs, so neither stops a determined cheat.

Not covered: §QOL loading, error and empty states on every read and write; the nickname's
maximum length in its zod schema; the rules being validated, deployed only on the owner's go,
and read back (§FIREBASE). The leaderboard is not content for crawlers, which is the reason
§FIREBASE's rule exists.

---

## Open against the fleet rules — not yet decided

*Real divergences with **no** exception granted. Backlog, not policy. This round (the owner's
"standalone tidy-up", 2026-12-04) closes most of them; what it does not close stays here.*

| Rule | Gap | Tracked as |
| --- | --- | --- |
| §STRUCTURE | Code sits at the root (`app/`, `components/`, `lib/`, `store/`), `@/*` → `./*` | This round: move to `src/` per the exception above |
| §NAMING (node) | 9 component files are PascalCase (`SudokuBoard.tsx`…); `components/ui/` is kebab-case | This round: `git mv` to kebab-case in the move, `check-file` lint rule (owner's yes, 2026-12-04) |
| §RUNTIME (node) | No Node pin; `@types/node` ^20 | This round: Node 26 in `engines` and `.nvmrc` (owner, 2026-12-04) |
| §RUNTIME (node, web) | No `src/lib/env.ts`; no `.env.example` (and no `!.env.example` in `.gitignore`) | This round, with the Firebase config |
| §RUNTIME (web) | No security headers. `output: 'export'` ignores `next.config` `headers()` | This round: set them in `vercel.json` |
| §STATE (node) | No zod. Saved games and the leaderboard are `JSON.parse(...) as T`; `app/page.tsx` parses `sudoku-save` by hand | This round: schemas in `src/games/sudoku/schemas/` |
| §STATE (web), §MODULES | One store (`store/sudokuStore.ts`, 465 lines) holds UI state (selection, note mode, pause, toast log) and game data; it calls storage and toasts directly | This round: split on touch |
| §DATA | `lib/storage.ts` is half an adapter; `app/page.tsx` reads `localStorage` itself | This round: `src/games/sudoku/data/` |
| §TESTING (node) | No tests | This round: Vitest for `domain/` and `schemas/` |
| §BUILD (app) | `eslint`: 4 errors (`useHint` named like a hook; setState in effects in `app/page.tsx` and `ThemeToggle.tsx`) | This round |
| §BUILD (node) | No `.github/workflows/gates.yml` | This round (owner's yes, 2026-12-04) |
| §SECURITY | No credential pre-commit hook; `.gitignore` lacks `.secrets/` | This round, at adoption |
| §SECURITY | `master` is not protected | Owner: "not now" (2026-12-04). Raised again at the first release |
| §DESIGN, §STYLING, §SHADCN | No motif, no `design-system.md`; stock shadcn components; raw Tailwind palette classes (`gray-*`, `blue-*`) and inline `style` objects in components | Motif round with `design-motif`, mockups first (§OWNER) |
| §COMPONENTS | No `components.md` | Written with the move, when the paths settle |
| §QOL, §SHADCN | Board cells are clickable `div`s: no keyboard focus, no accessible names | This round, with the phone-layout mockup |
| §FORMS (web) | No `error.tsx` | This round |
| §DOCS | No `data-model.md`, `environment.md` | Written when the score entity and the Firebase variables land |

Bugs found in the same pass are in `docs/STATUS.md`, not here: they are not divergences.

---

## Fully compliant — worth stating

- §TS — `"strict": true` in `tsconfig.json`; `tsc --noEmit` clean (2026-12-04).
- §NPM — npm, one lockfile (`package-lock.json`). An existing project keeps its manager.
- §STYLING — Tailwind v4, CSS-first, no `tailwind.config.ts`.
- §SHADCN behaviour — the ui kit is shadcn on **Base UI** primitives (`components.json`
  `style: base-nova`). What is stock is the *look*, tracked above, not the behaviour.
- §FIREBASE two-SDK boundary — the project uses the client SDK only. There is no Admin SDK and
  none is planned (see the exception above).
- §SECURITY — no credential in the tree or history (searched 2026-12-04: key, token, secret,
  password, `AIza`, private-key patterns). `.mcp.json` lists MCP servers only. `.gitignore`
  covers `.env*`.
- §GIT — multi-branch from 2026-12-04: work on `dev`, `master` deploys to production.

---

## §DOCS Document set — mapped, not duplicated

| §DOCS document | Here |
| --- | --- |
| `conventions.md` | this file |
| `decisions.md` | [`decisions.md`](./decisions.md) |
| `design-system.md` | not yet — the motif round writes it |
| `components.md` | not yet — written with the move to `src/` |
| `data-model.md` | not yet — written with the schemas (saved game, score) |
| `environment.md` | not yet — written when the Firebase variables land |
| `docs/STATUS.md` | [`docs/STATUS.md`](./docs/STATUS.md) — the snapshot only |
| `docs/log.md` | [`docs/log.md`](./docs/log.md) — the session log |
| `issues.md` | not kept — open items live in `docs/STATUS.md` |
| `roadmap.md` | not kept — the Arcade plan is `E:\Projects\project-plans\plans\tinker-arcade\README.md` |
