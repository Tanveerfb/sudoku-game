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
  domain/      pure logic: board rules, solver, generator, game moves, ranking
  data/        the game's data adapter (types, device storage; Supabase when built)
  schemas/     zod schemas for the difficulty, the saved game and scores
  stores/      the game's zustand stores (game data apart from interface state)
  components/  the game's own components
src/app/                 the pages
src/components/          pieces another game would share (theme toggle, ui kit)
src/hooks/               shared hooks
src/lib/                 cn, format-clock; env and the Supabase client when they land
```

Within the module the §STRUCTURE roles keep their names (`domain/`, `data/`, `schemas/`), and
every other rule applies inside it: no React or storage in `domain/`, every read and write
through the adapter (§DATA).

Not covered: the `@/` alias rule. `@/*` points at `./src/*`, as §STRUCTURE says.

### §FORMS, §SECURITY — scores are written from the browser, under Supabase row-level security. **Exception granted 2026-12-04.**

The standard wants every public write rate-limited per visitor by hashed IP (`rules/web.md`
§FORMS) and anything a client can forge decided server-side (§SECURITY).

Sudoku stays a **static export** (`output: 'export'`) and has no server. Instead (owner,
2026-12-04, first for Firebase, then again for Supabase: "Browser + DB limits"):

- The browser signs in with **Supabase anonymous sign-in** and inserts its score with the
  publishable key. Each score carries `user_id = auth.uid()`, so linking a Tinker Arcade
  account later upgrades the same user and keeps the scores (the arcade plan, 2026-12-04).
- **The database is the only control**, in migrations under `supabase/migrations/`: an
  insert-only policy for `user_id = auth.uid()` (no update or delete), a nickname of 1 to 20
  characters, sensible bounds on time and difficulty, a per-user cap on scores an hour, and
  Supabase's anonymous sign-in rate limit left on.
- The leaderboard page reads in the browser, with loading, error and empty states.

It stays that way because:

- The owner chose it over a server route that would check the solved grid and rate-limit by
  IP: no server, no secret key on Vercel, and offline play keeps working from a static build.
- The time is reported by the browser either way, so it is an honour-system leaderboard; a
  server check can come later.

Not covered: §QOL loading, error and empty states on every read and write; the nickname's
maximum length in its zod schema as well as in the database; migrations applied only on the
owner's go and read back (§GIT, *Production outside git*). Which Supabase project is still
being decided.

### §OWNER, §STRUCTURE (web), §SHADCN — locked designs as canvas source. **Exception granted 2026-12-04.**

The standard moves a locked mockup to one static `docs/design/<name>.html`, drafted in a
gitignored `public/_mockups/`.

Sudoku's mockups are made on Design-canvas Artifacts (the owner reviews on his phone), and a
locked one is kept as the canvas's source in `docs/design/<name>/` — `motif/`,
`components/round-1/` to `round-3/` — with a README naming each pick and linking the live
canvas.

It stays that way because the canvas is the form the owner approved, and a static copy would
be a second version to keep in step. Proposed to the standard:
https://github.com/Tanveerfb/fleet-standards/issues/52; retired when that merges.

Not covered: the mockup rule itself — every visual change still starts as a mockup the owner
approves, desktop and 390 px.

---

## Open against the fleet rules — not yet decided

*Real divergences with **no** exception granted. Backlog, not policy. This round (the owner's
"standalone tidy-up", 2026-12-04) closes most of them; what it does not close stays here.*

| Rule | Gap | Tracked as |
| --- | --- | --- |
| §RUNTIME (node, web) | No `src/lib/env.ts`, no `.env.example`: there are no variables yet | With the Supabase config (STATUS open items) |
| §SECURITY | `master` is not protected | Owner: "not now" (2026-12-04). Raised again at the first release |
| §FORMS (web) | No `error.tsx` | With the online leaderboard, the first code that can fail at a network call |
| §TESTING | The kit's motion (sheet, slips, press, loading fade) not yet checked on film | Before the owner's review of the kit |
| §DOCS | No `environment.md` | When the Supabase variables land |

Closed at adoption, 2026-12-04, and kept here only so nobody hunts for them: the move to
`src/` and kebab-case names; the Node 26 pin; zod schemas at every storage read; the data
adapter; the store split; Vitest; the lint errors; `gates.yml`; the credential hook and
`.secrets/` in `.gitignore`; security headers (in `vercel.json`, since a static export ignores
`next.config` headers); `components.md`; `data-model.md`. Closed by the kit build,
2026-12-04: raw palette classes, inline styles and stock shapes (§STYLING, §SHADCN); board
cells as `div`s without focus or names (§QOL).

Bugs found in the same pass are in `docs/STATUS.md`, not here: they are not divergences.

---

## Fully compliant — worth stating

- §TS — `"strict": true` in `tsconfig.json`; `tsc --noEmit` clean (2026-12-04).
- §NPM — npm, one lockfile (`package-lock.json`). An existing project keeps its manager.
- §STYLING — Tailwind v4, CSS-first, no `tailwind.config.ts`.
- §SHADCN behaviour — the ui kit is shadcn on **Base UI** primitives (`components.json`
  `style: base-nova`); the look is the project's own kit (2026-12-04).
- No backend option: the fleet has no Supabase option, so Supabase is recorded here and in
  `decisions.md`, as Brainstack does; the Firebase option was dropped 2026-12-04.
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
| `design-system.md` | [`design-system.md`](./design-system.md) |
| `components.md` | [`components.md`](./components.md) |
| `data-model.md` | [`data-model.md`](./data-model.md) |
| `environment.md` | not yet — written when the Supabase variables land |
| `docs/STATUS.md` | [`docs/STATUS.md`](./docs/STATUS.md) — the snapshot only |
| `docs/log.md` | [`docs/log.md`](./docs/log.md) — the session log |
| `issues.md` | not kept — open items live in `docs/STATUS.md` |
| `roadmap.md` | not kept — the Arcade plan is `E:\Projects\project-plans\plans\tinker-arcade\README.md` |
