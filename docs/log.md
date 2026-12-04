# Sudoku — session log

*History: what happened in each session, newest first. **Nothing loads this file by default**
(`project-rules.md` §DOCS) — `docs/STATUS.md` holds what is true now, and `relay` reads only
the newest entry here. Written by the `checkpoint` skill.*

*__Mark what died:__ when a session deletes or replaces something an older entry describes,
that entry gets `**RETIRED — <what replaced it>, commit <hash>**` as its first line.*

*__Fold at ~800 lines:__ move the oldest entries **verbatim** to
`docs/archive/log-<YYYY-MM>.md`, each leaving a one-line stub here with a link.*

---

### 2026-12-04 (3rd session, release) — `git CPR`: the first release from `dev`

Commits `488386b`, `210743f`, `49321e0`, `32271f7`, `6f04e17` and this one, then `master`
fast-forwarded from `137ac27` (the June build). Gates, Node 26.14: `vitest run` 58 passed;
`tsc --noEmit`, `eslint`, `npm run build` exit 0.

- **Release method:** `CLAUDE.md` named none, so the owner was asked: **"Fast-forward"**
  (`git push origin dev:master`). Offered instead: a squash pull request or a merge pull
  request. Recorded in the *Deploys* line and `decisions.md`; the old line moved to
  `docs/record/root.md`.
- **Branch protection**, raised again as he asked at adoption: **"Protect master"**: no force
  pushes, no deletion; no required pull request, so the fast-forward still lands. The gap's
  row left `conventions.md`'s open table.
- `CLAUDE.md` gained the `_sudoku_` migration-name trap under *Things to avoid*.
- No skill proposals: nothing this session was done twice.

### 2026-12-04 (3rd session, last) — The online leaderboard goes live on Supabase

Commits `488386b`, `210743f` and the docs commit after them, on `dev`. The studio manager
confirmed Brainstack's keepalive fix (Brainstack `3258c46`, policy dropped, `authenticated`
revoked); then each step on the owner's go, asked one at a time.

- **Version clash, caught before the push.** Brainstack's fix used version `20261204120000`,
  the same as Sudoku's migration; the CLI keys by version, so `db push` would have skipped
  Sudoku's table. Renamed to `20261204180000` (`git mv`, never applied). `decisions.md`.
- **Anonymous sign-in:** owner chose "You flip it"; he turned it on in the dashboard ("It's on").
- **Migration:** `supabase link` (no database password needed: the CLI uses a temporary
  login role), `migration list --remote` (remote `20261119120000`, `20261204120000`),
  `migration fetch --remote` (the two copies; init differs from Brainstack's file in blank
  lines only), `db push --dry-run --remote` (only Sudoku's), then on "Apply it" the push.
  Read back with `db query --remote --read-only` (without `--read-only` the CLI refuses in
  agent mode; `information_schema` grant views came back empty for other roles, so the
  privilege functions were used). Advisors: expected warnings only.
- **Keys:** on "Set them", the publishable key taken through a filter that prints only
  `type: publishable` (the secret never printed), `.env.local` written, `vercel link`, both
  values added for Production and Preview, then pulled back and compared.
- **Seen working** locally with the real keys: a post as "Test fox" (0:45 on easy), listed
  with "you"; the negative REST checks in `docs/STATUS.md`. Then, on the owner's "Remove it
  now", the row was deleted (`db query --remote --yes`, matched on nickname, difficulty and
  time; it was the only row) and the table counted back at 0. The anonymous test player stays
  in `auth.users`, holding nothing.
- **Manager's audit passed** (CI green, no secrets) with one finding: the fetched Brainstack
  migrations were committed to this public repo in `210743f`. On the owner's "Untrack it from
  now": `git rm --cached` on both, kept on disk, `.gitignore` tracks only `*_sudoku_*.sql`;
  `db push --dry-run` still up to date. History not rewritten.
- **For the manager:** Brainstack's leaked-password protection is off (Supabase advisor).

### 2026-12-04 (3rd session, later) — Supabase: Firebase out, the online leaderboard built

Commits `39a26de` (Firebase dropped) and the leaderboard commit after it, on `dev`. Gates,
Node 26.14: `vitest run` 58 passed (4 new: nickname, posted score, top-scores row); `tsc`,
`eslint`, `npm run build` exit 0.

**Asked and answered** (each in `decisions.md`): the studio manager recommended; the owner
answered "ask manager." on the project (the manager then chose Brainstack's shared project,
`gnzqfztfqfvoggtzried`, under that delegation, with five conditions), "Browser + DB limits"
on writes, "Remove it now" on Firebase, "Build it" on the leaderboard.

**Read, not changed — Brainstack** (`supabase/migrations/20261119120000_brainstack_init.sql`
and its app): seven tables select-own-rows only, `anon` revoked, no write policies; every page
and action checks the owner's user id; the API needs secrets. One loose rule: `keepalive`,
`for select to authenticated using (true)`. Nothing reads it with a user session
(`src/lib/data/keepalive.ts` writes with the secret key), so the fix for Brainstack is:

```sql
-- Brainstack: keepalive is written and read only by the server with the secret key.
drop policy "signed-in users read the last ping" on public.keepalive;
revoke all on public.keepalive from authenticated;
```

**The CLI and a shared history** (v3.2.0 from Brainstack's install; Context7 on
`supabase/cli`): `db push` fails with "Remote migration versions not found in local
migrations directory" when the remote holds another repo's versions; `migration fetch
--remote` pulls them into the local folder.

**Built:** Firebase out (package, option file and import, `no-firebase`, the MCP server); the
§FORMS/§SECURITY exception restated for Supabase. `@supabase/supabase-js` 2.120;
`src/lib/env.ts`, `src/lib/supabase.ts`, `.env.example`, `environment.md`;
`schemas/online-score.ts`; the `OnlineScores` adapter (`data/supabase-scores.ts`: anonymous
sign-in once, insert, `sudoku_top_scores`, errors written for the player); the nickname kept
on the device; `BrushedInput`, `PostScoreForm` (with the arcade-link `TODO:`),
`OnlineBoard` read with `use()` under Suspense and an `ErrorBoundary`, `error.tsx`; the
migration `20261204120000_sudoku_scores.sql`. Seen in the browser with no keys: the error
state, the nickname check, a failed post's message.

**Nothing live changed.** No anonymous sign-in, no migration applied, no keys set.

---

### 2026-12-04 (3rd session) — the kit built

Resumed after a compact; relay matched (`dev` @ `3392930`, clean, hooks live) bar one stale
line (STATUS said 2 exceptions, there are 3), fixed. Owner: "continue" → built the locked kit
(Open item 4). Gates, Node 26.14: `vitest run` 54 passed (48 + 6 new: hinted cells,
`hasProgress`); `tsc`, `eslint`, `npm run build` exit 0.

**Built:** `ui/button.tsx` restyled to the Moss slab family; `ui/sheet.tsx` on Base UI Drawer
(bottom sheet, swipe down, centred from `sm`); `ui/sonner.tsx` as paper slips (`showSlip`);
`brushed-tabs.tsx` on Base UI RadioGroup; `brush-stroke.tsx`, `enso.tsx`, `empty-state.tsx`,
`brushed-list.tsx`; the board as labelled buttons with one tab stop, the brush drawing over
it, the ensō, hint dot, wavy wrong number and dashed focus; ink-rule keys; `game-controls`,
`play-actions`, `game-sheets` (continue, confirm new game, solved with ripples),
`rules-sheet` (renamed from `rules-modal` with `git mv`), `activity-log` as a sheet,
`site-header`; footer credit; leaderboard as best card plus brushed list. Removed the stock
`dialog`, `card`, `badge`, `select` and Geist Mono. Domain: `hinted` on the game and the save,
`hasProgress`, `isHinted`; the store sends a hint slip. Tokens added: `shadow-board`,
`shadow-lift`, `scrim`, `ease-sheet`, `animate-fade-slow`, breakpoint `pad`. What the build
had to decide is in `decisions.md`.

**Seen in the built-in browser** at desktop, 390 and 360 px: the list in STATUS. One bug found
and fixed there: a brush stroke positioned with `left`/`right` kept the SVG's own width (75 px
under a 44 px icon) — an `<svg>` is a replaced element, so `BrushStroke` now wraps it in a
span that takes the box.

**Mid-build, the owner:** "we are going to use supabase actually for scores. drop firebase.
ask your manager session about it." Asked the studio-manager session (project, setup, write
path, when Firebase leaves); recorded in `decisions.md`; nothing backend-side changed.

**The mistake worth keeping.** `left-2 right-2` on an `<svg>` does not stretch it: replaced
elements keep their intrinsic width. Give a box-filling SVG a wrapper.

---

### 2026-12-04 (2nd session) — motif: Ink and moss, tokens, the component kit

Commits `25474d6` (motif), `fa6d857` (tokens), `374b21a` (kit) and this checkpoint's, on
`dev`, pushed; preview only. Gates at the checkpoint (owner: "git checkpoint first"), Node
26.14: `vitest run` 48 passed in 4 files; `tsc --noEmit`, `eslint .`, `npm run build` all
exit 0. Checkpoint fixes: STATUS said CI "runs on this push" (it ran green on `023deca`) and
listed "the font is Geist" as verified (now Inter; that check moved here as history); the
`CLAUDE.md` credit line said the placement was still to be mocked up (the locked mockup puts
it in the footer; old line in `docs/record/root.md`); README says dark by default. At the
pause the owner chose to file a proposal (canvas source as the locked record):
https://github.com/Tanveerfb/fleet-standards/issues/52, recorded as an interim exception in
`conventions.md`; then "Compact, then continue".

**Component round** (owner: "Start component round"), three rounds on Design canvases, three
options per component in every state, picks asked one at a time: round 1 board C Ink brush,
keys C Ink rule, buttons A Moss slab; round 2 dialogs B bottom sheet, toasts B paper slip,
difficulty/tabs C brushed tabs, input B brushed line, plus his yes to confirming before a
mid-game switch; round 3 header B brushed mark (over the recommended plain bar), lists B
brushed list (over the recommended two-line rows; name and time only), empty B ensō. Each
round's source copied to `docs/design/components/round-N/` with a README of picks. Token
`brush` added (`#8b9683` / `#6f6a5a`, 5.50 and 5.18:1 on cells). `design-system.md` gains
the kit table; signature elements now name the ink-brush board and ensō (ripples kept for
the solved moment only). No component built yet.

**Tokens** (owner: "Do tokens next"): contrast checked exactly by a script — every text pair
passed (lowest 5.13:1, moss on cell-same, light), but `line-strong` (control outlines) was
2.01:1 dark and 1.74:1 light; on the owner's yes it became `#656b5f` / `#8e897c` (3.37 and
3.01:1). `src/styles/globals.css` rewritten: motif variables in `:root`/`.dark`, `@theme`
utilities (`bg-ground`, `text-moss`, `border-line-strong`, `font-display`, `text-digit`,
`h-key`…), shadcn names pointed at them, radius 4 px, unused sidebar/chart variables removed.
`layout.tsx`: Inter and Shippori Mincho via `next/font` (Geist sans dropped; Geist Mono kept
for the timer and rules table), `defaultTheme="dark"` with `enableSystem={false}`, theme
colour `#121412`; page and body backgrounds on `bg-ground`; manifest colours. Seen in the
built-in browser: html has `dark` on a fresh load, body `#121412` / `#e9e6dc`, Inter, primary
button moss, dialog title in Shippori Mincho; at 390 px no sideways scroll. The board and
header keep their old greys until the component round — a mixed look on the preview.

**Motif:**

Resumed; relay matched (`dev` @ `023deca`, clean, in step with origin). Ran `design-motif`.
Brief from the owner: "calm and focused", nothing off the table, "no linked motif" (its own
look, not tied to Brainstack or the Arcade), dark first. Way in: show me. Round 1 tiles
(Design canvas, https://claude.ai/artifact/LUxLo16DyDAm34fCqALa3u): Zen garden, Notebook,
Editorial, Deep space — he picked Zen garden, then the suggested variant Ink and moss over Zen
garden as tiled, Wabi-sabi and decide-for-me. Full mockup
(https://claude.ai/artifact/Xfk6mph7NQWPg6Y1LDe1iV): the game screen as one component at
1280 and 390 px, light phone, the solved sheet with the nickname form, the leaderboard table
and an empty state, credit in the footer. Locked on round 1. Text-on-colour ratios computed by
hand, all above 5:1. Recorded: `design-system.md` (motif block, the mockup's values, ratios),
`decisions.md`, the Motif line in `CLAUDE.md` (old line to `docs/record/root.md`), the
mockup's source in `docs/design/motif/`. No code changed.

---

### 2026-12-04 (1st session) — audit and adoption of the fleet standard

Commits `16e82ad` (adoption), `92d3c4a` (move), `0be5c9e` (domain and fixes) and the
hygiene commit after them, all on `dev`, pushed; `dev` builds a Vercel preview and does not
deploy to production.

Started from a studio-manager brief for a "standalone tidy-up". Read the code, built it
(Node 24.21: `tsc` clean, build passes, eslint 4 errors), timed the generator (hard: median
67 ms, max 1,566 ms, 22–28 clues over 30 runs) and played the live site in the built-in browser
at desktop and 390 px. Reproduced live: Times New Roman font (`--font-sans` self-reference),
a won game offered as "Continue" after reload, a blank board after closing that dialog, undo
after a hint erasing the hint. No credential in tree or history.

The brief said "keep the Firebase leaderboard"; there was none — `firebase` installed, never
imported, scores in `localStorage`. The owner chose to connect Firebase in a new project, with
nicknames at win and anonymous sign-in, scores written from the browser under Firestore rules
(declined: a server route). Then the adoption questions, each in `decisions.md`: multi-branch
on `dev`; no frozen files; kind web; credit yes, showcase not now, no Trello, no SQLite, AI for
later; game module `src/games/sudoku/`; kebab-case rename; zod, vitest, check-file,
`@types/node`; Node 26; CI gates yes; branch protection not now; skill copies yes.

Wrote `conventions.md` (2 exceptions, 17 queued gaps), `decisions.md`, `CLAUDE.md`,
`AGENTS.md` and `GEMINI.md` pointers, `docs/STATUS.md`; copied `project-rules.md` and
`rules/` (app, ui, node, web, options/firebase, options/ai); installed `.githooks/pre-commit`
(`core.hooksPath`), `.gitattributes`, and the fleet skill copies and hooks. No code changed
in that commit.

Then the tidy-up on `dev`. Installed Node 26.14 with fnm; added zod 4.6.7, vitest 5.1.2,
eslint-plugin-check-file 3.3.2, `@types/node` 26.6. Moved the code into `src/` with `git mv`,
kebab-case names, `@/*` → `./src/*`. Split `lib/sudoku.ts` into `domain/board.ts`,
`solver.ts` (bit masks, fewest-candidates-first) and `generator.ts`; the first generator tried
30 grids per hard puzzle (always 22–23 clues, median 352 ms, worst 604 ms), cut to 8 (22–24,
median 115, worst 246). Moved the game rules out of the 465-line store into
`domain/game.ts` and split the store into game, board-UI and activity stores; zod schemas and
a data adapter for device storage. Fixed, without visual change: won game returning as a save
and scoring twice; blank board after closing the continue dialog (closing now continues);
hint lost on undo (hints are now written into the undo snapshots); timer saved only on moves;
moves while paused; the same wrong number counted twice; the win dialog's close button; the
select's lowercase label; the 4 lint errors; the service worker (network-first pages, cache
`sudoku-v2`). Then: removed the 27 `.playwright-mcp/` logs, `.gitignore` additions, security
headers in `vercel.json`, `gates.yml`, a real README.

**A visual fix without a mockup (§OWNER's exception):** the font. `--font-sans` pointed at
itself, so every page showed Times New Roman; it now maps to Geist, which `layout.tsx` already
loaded — the design the code intended. Also the difficulty select's closed label ("Easy").

Hard's target stays 22 clues, as the June code had it; hard now lands on 22–24 instead of
22–28.

**The mistake worth keeping.** The brief described a Firebase leaderboard. The code had
none. A dependency in `package.json` is not evidence a feature exists — check the imports.
