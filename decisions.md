# Decisions — Sudoku

Why each non-obvious choice was made. **Append only.** A decision that turns out wrong gets a
**new entry reversing it, not an edit** — the wrong reasoning is the valuable part.

Required by [`project-rules.md`](./project-rules.md) §DOCS. Started 2026-12-04, at the
adoption of the fleet standard. Nothing earlier was written down; the two commits from
2026-06-19 carry no decisions.

---

## Declined, never again

*The one part of this file kept current: one line per thing the owner ruled out, pointing at
the dated entry that holds the decision. Read it before proposing anything.*

- A server route (Admin SDK, hashed-IP limit) for posting scores — 2026-12-04 entry "Scores
  are written from the browser"; asked again for Supabase and declined again — 2026-12-04
  entry "Supabase: writes from the browser; Firebase removed"
- Firebase for scores — 2026-12-04 entry "Scores go on Supabase, not Firebase"
- A Trello board — 2026-12-04 entry "Adopted onto the fleet standard"
- SQLite — 2026-12-04 entry "Adopted onto the fleet standard"
- A motif linked to Brainstack's or the Arcade's ("no linked motif") — 2026-12-04 entry
  "Motif: Japandi — Ink and moss"

---

## 2026-12-04 — Adopted onto the fleet standard (v4.1.0), as a standalone round

**Sudoku is brought onto the fleet standard as an adoption, in its own repo, shaped to move
into Tinker Arcade later.** The owner chose a small, standalone round ("Standalone
tidy-up"): fleet standard, tidy-up, fixes. Tinker Arcade, Supabase, new games and accounts
are out of this round.

- **Kind:** web project — loads app, ui, node, web (confirmed by the owner).
- **Options:** studio credit **yes** (Tinker Together); studio showcase **not now**, offered
  again after the first release; Trello **no**; Firebase **yes** (entry below); SQLite **no**;
  AI **yes**, for later — the owner wants AI features, not built this round, and
  `ai-setup` runs when they are.
- **Frozen files:** none (owner).
- **Hours:** logged under their own tag, not billed to Tinker Together.

## 2026-12-04 — Multi-branch: work on `dev`, `master` is production

**Work happens on `dev`; `master` changes only on the owner's `git CPR` or `git release`.**
`master` was the only branch and Vercel deploys it to
https://sudoku-game-ruddy-ten.vercel.app, so a push to it is a release. Alternatives offered:
single-branch on `master` (like Brainstack, which had no live users), or local only.

## 2026-12-04 — The leaderboard goes online with Firebase, in a new project

**Scores move to Firestore in a new Firebase project, `sudoku-game` (Spark plan,
`australia-southeast1`).** The audit found the "Firebase leaderboard" did not exist: `firebase`
was in `package.json` but nothing imported it, and the leaderboard was `localStorage`, top 5
per difficulty, one device only. Offered: keep it on the device and drop the unused package,
or connect Firebase. The owner chose Firebase.

Its own project rather than a collection in `tinker-together-studio`, so game scores share no
rules or quota with the studio site. This adds a backend the original brief had left out, and
the Arcade is planned on Supabase, so this work is redone when Sudoku joins it.

**Names:** after a win the player types a short nickname (remembered on the device) and may
skip posting. Offered instead: no names at all, or nicknames held until the owner approves
each one.

## 2026-12-04 — Scores are written from the browser, under Firestore rules

**The site stays a static export; the browser signs in anonymously and writes its score with
the client SDK; `firestore.rules` checks every field and limits each browser to one score a
minute.** The alternative was a Next.js route with the Admin SDK that would check the solved
grid against the puzzle and rate-limit by hashed IP, at the cost of dropping static export,
adding `firebase-admin` and a service-account key. The owner chose the browser path. In both,
the time is reported by the browser, so neither stops a determined cheat.

Recorded as a granted exception in `conventions.md` (§FORMS, §SECURITY, §FIREBASE).

## 2026-12-04 — The game lives in `src/games/sudoku/`, like Brainstack

**Everything that belongs to the game moves into one module, `src/games/sudoku/`**, with
`domain/`, `data/`, `schemas/` inside it, the same shape as Brainstack, so it can move into the
Arcade as a copy. Offered instead: the plain §STRUCTURE layout (`src/lib/domain/` and
friends, which the brief had named), or leaving the code at the root.

## 2026-12-04 — File names become kebab-case, during the move

**The 9 PascalCase component files are renamed to kebab-case with `git mv`, in the same commit
that moves them into `src/`, and `eslint-plugin-check-file` enforces it.** The standard lets an
existing project keep its convention; the owner chose to rename since every file moves anyway.

## 2026-12-04 — New packages: zod, vitest, eslint-plugin-check-file, @types/node

**Approved by the owner:** `zod` (saved games, scores read back from Firestore, the env
config), `vitest` (dev: tests for `domain/` and `schemas/`), `eslint-plugin-check-file` (dev:
file-name lint), and `@types/node` moved off ^20 to the pinned Node major. All four are what
Brainstack uses.

## 2026-12-04 — Node 26

**Node is pinned to 26** (`engines` and `.nvmrc`). Vercel's default for new projects is Node 26
LTS, with 24 and 22 still supported (Vercel's notes, 2026-10-29). Offered: Node 24, matching
Brainstack and this PC; the owner chose 26, which the standard's "pin the platform's current
LTS" also points at. This PC had Node 24.21 under fnm; 26 is installed with fnm.

## 2026-12-04 — CI gates, yes; branch protection, not now

**`.github/workflows/gates.yml` is added from the fleet template** (typecheck, lint, tests,
build; read-only permissions; actions pinned by commit). **`master` is not protected for now**
(owner: "Not now"); releases push `dev` to `master` directly. Raised again at the first
release.

## 2026-12-04 — Fleet skills and hooks copied into the repo

**The fleet skills go into `.claude/skills/`, their reference files into `.claude/fleet/`,
and the shell-write and after-compact hooks into `.claude/settings.json`**, so a cloud
session has them too. The two hook scripts were compared with Brainstack's copies and are
identical. Offered instead: the hooks only, or neither.

## 2026-12-04 — Motif: Japandi — Ink and moss

**Sudoku's motif is Ink and moss**, a suggested variant of the Japandi family's Zen garden:
stone-dark ground, faint raked lines, an ink-wash board, Shippori Mincho digits, moss green as
the one accent, ripples for the solved moment and empty states. **Dark first.** Locked
mockup: `docs/design/motif/` (live canvas linked from its README); values in
`design-system.md`.

The brief (owner): calm and focused; nothing ruled out; **its own look, not linked to
Brainstack's or the Arcade's** ("no linked motif"); dark first.

The way in was *show me*: one page of four sample tiles, same pieces in each —
**Zen garden** (picked), **Notebook** (graph paper, pencil entries), **Editorial** (newspaper
puzzle page), **Deep space** (night sky). Then the variant: Zen garden as tiled, **Ink and
moss** (picked), Wabi-sabi, or decide for me. The full mockup was locked on its first round.

Not covered: tokens (`@theme`) and the component round, which wait for the owner's say-so.
The locked mockup is kept as the Design-canvas source files rather than one static
`docs/design/motif.html`, since that is the form it was approved in.

## 2026-12-04 — Tokens set; control outlines darkened to pass 3:1

**The locked mockup's values are tokens in `src/styles/globals.css`** (owner: "Do tokens
next"), with the shadcn names pointed at them, Inter and Shippori Mincho loaded with
`next/font`, and the app **dark by default without following the system setting**, which is
what "dark first" asked for; the toggle still switches.

**One value changed:** checked exactly by script, every text pair passed (lowest 5.13:1), but
the outline on buttons, inputs and number keys was 2.01:1 in dark and 1.74:1 in light, under
the 3:1 a control boundary needs. The nearest passing shades of the same hue, `#656b5f` dark
and `#8e897c` light, replace `#424a3e` and `#bdb6a5`, on the owner's yes. Offered instead:
keep the faint outlines and give every outline-only control a surface fill.

Geist (sans) was dropped for Inter, the mockup's body font.

## 2026-12-04 — Component round 1: Ink brush board, Ink rule keys, Moss slab buttons

**Picked by the owner from three options each** (canvas
https://claude.ai/artifact/4DdRkyftfnLAEJdnf5mxaK, every state shown, dark with a light strip):

- **Board — C · Ink brush** (signature component): thin cell lines; the 3×3 boxes and the
  board edge are hand-brushed ink strokes, one drawing; the selected cell gets an ensō, a moss
  circle round the number. Lost: A · Raked frame (the locked mockup's flush grid), B ·
  Stepping stones (rounded cells, gravel gaps).
- **Number keys — C · Ink rule**: no box; the digit over a short moss rule that shortens as
  that number is placed. Lost: A · Slab (outlined, "5 left" in words), B · Pebble (count as
  dots).
- **Buttons — A · Moss slab**: flat moss with ink text, the one filled thing on screen. Lost:
  B · Stone step (moss edge), C · Seal (outline with a hanko-style stamp).

Rounds 2 (dialogs, sheet, toasts, select, tabs, inputs) and 3 (header, cards, table, empty
states, skeletons) follow.

## 2026-12-04 — Component round 2: sheet, paper slip, brushed tabs, brushed line

**Picked by the owner** (canvas https://claude.ai/artifact/G3CZwwZJZw7bGKvnkZXAXR):

- **Dialogs — B · Bottom sheet**: on a phone every dialog rises from the bottom with a grab
  handle (swipe down closes); on desktop a centred panel. Lost: A · Paper panel, C · Hanging
  scroll (brushed rods).
- **Toasts — B · Paper slip**: slides out from under the header edge, square-cornered, with a
  short brush stroke in the message's colour; the solve message in the serif. Lost: A · Top
  card, C · Whisper line (no overlay).
- **Difficulty picker and leaderboard tabs — C · Brushed tabs**: plain words, the chosen one
  underlined with a brushed moss stroke. Lost: A · Dropdown (today's pattern), B · Segmented
  stones.
- **Nickname input — B · Brushed line**: no box; a brushed ink line that turns moss and
  thicker on focus. Lost: A · Outlined, C · Stone field.

**Behaviour change, owner's yes:** switching difficulty or starting a new game mid-puzzle now
asks first in the sheet ("Start a new hard game? This one will be lost."), but only when the
game has at least one move; a fresh or finished game switches at once. Offered: keep
switching instantly, as before.

## 2026-12-04 — Component round 3: brushed mark, brushed list, ensō; the kit is locked

**Picked by the owner** (canvas https://claude.ai/artifact/FiZHLVdKSCuujW31kKnZ52):

- **Header — B · Brushed mark**: no bar or line, the raked ground runs under it; the title
  carries a brush stroke; on a phone Activity and Leaderboard are icons (labelled for screen
  readers, with tooltips), with their words on desktop; the current page gets the brushed
  moss stroke. Lost: A · Plain bar (recommended), C · Menu sheet.
- **Lists — B · Brushed list**: the leaderboard, activity log and best card as one line per
  entry with faint brushed separators, top three ranks in moss; **name and time only**, no
  mistakes or hints in the leaderboard list. Lost: A · Ruled table, C · Two-line rows
  (recommended, which kept every number).
- **Empty, loading, error — B · Ensō**: a brushed moss circle open at the top, the board's
  selection mark; placeholder rows with brush-stroke ends; loading never spins. Lost: A ·
  Ripples (from the locked mockup), C · Raked stones.

**The kit is complete.** Locked designs: `docs/design/components/` (README lists every pick).
One token added for it: `brush` (`#8b9683` dark, `#6f6a5a` light) for the brushed strokes —
5.50:1 on a dark cell, 5.18:1 on a light one, above the 3:1 a boundary needs.

The ripples stay for the solved moment (locked mockup); empty states use the ensō.

## 2026-12-04 — Locked designs kept as canvas source; proposed to the fleet

**Locked mockups stay as Design-canvas source in `docs/design/<name>/` with a README of
picks**, not one static `docs/design/<name>.html` as §OWNER says. The owner reviews on his
phone, and canvases showed every option and state side by side. At the checkpoint he chose to
send it to the standard: https://github.com/Tanveerfb/fleet-standards/issues/52. Until that
merges, this is the exception recorded in `conventions.md`. Geist Mono stays for the timer and
rules table until the component round. The unused shadcn sidebar and chart variables were
removed.

## 2026-12-04 — Scores go on Supabase, not Firebase (reverses "The leaderboard goes online with Firebase")

**The owner, mid-build: "we are going to use supabase actually for scores. drop firebase."**
The Firebase project was never created, so nothing is live to remove. Which Supabase project,
who sets it up, how scores are written (the static export has no server) and when the
`firebase` package and the Firebase option leave the repo are asked of the studio-manager
session; until it answers, nothing backend-side changes. The entry "Scores are written from
the browser, under Firestore rules" and its exception in `conventions.md` fall with it, to be
replaced once the Supabase shape is decided.

## 2026-12-04 — The kit is built; what the build had to decide

**The locked kit is in the app** (owner: "continue" after the checkpoint, which pointed at
building it). Choices the designs left open, made in the build — each the smallest that fits:

- **Hinted cells are remembered.** The board's hint dot needs to know which cells a hint
  filled, so the game keeps `hinted` (saved with the game, `[]` for older saves) and a hint
  now sends its own slip ("Hint: row 3, column 7 is 5.", as the toast round showed).
- **"A move" for the confirm sheet** is any number, note, mistake or hint (`hasProgress`); a
  fresh or finished game switches at once.
- **How to play** stays, as a text button under the controls; the locked mockup had dropped
  the old Rules button without saying where it went.
- **The solved sheet has no nickname form yet**: posting needs the online leaderboard. Its
  main action is Play again, with the other levels as text buttons.
- **The device leaderboard** shows the best time as the round-3 best card (time, moss stroke,
  mistakes · hints · date) and the rest as a brushed list of rank, date and time — the
  round's "name and time only" list, with the date where a device score has no name.
- **Light-theme lift and scrim** were not mocked (the dialog round was dark only); derived
  quieter values are in `design-system.md`, flagged for the owner.
- **Motion** kept to the drawer's own curve over 300 ms and a 1 px press, off under reduced
  motion; not yet seen on film.
- The stock `dialog`, `card`, `badge` and `select` were removed (nothing uses them), and
  Geist Mono with them.

## 2026-12-04 — Supabase: writes from the browser; Firebase removed

The studio-manager session answered the Supabase questions with recommendations, each put to
the owner:

- **Which project — handed to the manager.** Offered: the shared Brainstack project
  (`gnzqfztfqfvoggtzried`, which the arcade plan treats as the arcade database, with its
  keep-alive) or a new one. The owner answered "ask manager." Before asking, Brainstack's
  policies were read (read only): its seven tables let a user select only their own rows,
  `anon` is revoked, there are no write policies, every page and action checks the owner's
  user id, and its API needs secrets; the one loose rule is `keepalive`, readable by any
  signed-in user (`using (true)`), which would include anonymous Sudoku players — a
  timestamp only, sent to the manager as a Brainstack note.
- **Writes — from the browser, limits in the database** ("Browser + DB limits"):
  anonymous sign-in, an insert-only policy on `user_id = auth.uid()`, nickname 1 to 20
  characters, sensible time and difficulty, a per-user hourly cap, Supabase's anonymous
  sign-in limit on. Told plainly: an honour-system leaderboard. Declined: a server route that
  re-checks the board. The arcade plan (owner, 2026-12-04, recorded in the plans repo) keys
  scores to the anonymous `auth.uid()`, so a later Tinker Arcade account carries them over;
  the link button and account pages come with the arcade, not here.
- **Firebase — removed now** ("Remove it now"): `firebase` uninstalled (never imported), the
  Firebase option dropped (`rules/options/firebase.md`, its import, `no-firebase` on the
  *Rules* line), the `firebase` MCP server taken out of `.mcp.json`. The fleet has no
  Supabase option, so Supabase is recorded here and in `conventions.md`, as Brainstack does.
  The §FORMS/§SECURITY exception is restated for Supabase; §FIREBASE leaves it.

## 2026-12-04 — The shared Supabase project (Brainstack's), on the manager's call

**Scores go in Brainstack's Supabase project (`gnzqfztfqfvoggtzried`), as `sudoku_*`
objects with RLS.** The studio-manager session's decision, made under the owner's delegation
(asked which project, he answered "ask manager."): one project is the arcade's identity
(arcade spec goal 5), so a later Tinker Arcade account links to the same user; Brainstack's
keep-alive already covers it; a second free project would need its own and split accounts.
Offered instead: a new project for Sudoku alone. Brainstack's repo is read, never edited, from
here. The manager re-checked the policy audit against Brainstack's init migration.

Its conditions, in order: (1) the `keepalive` policy (`to authenticated using (true)`) is
fixed in Brainstack, on the owner's choice, **before** anonymous sign-in goes on; the
migration goes to him as a message; (2) the shared migration history is settled with him
before the first push — the CLI (v3.2.0, checked 2026-12-04) refuses `db push` with "Remote
migration versions not found in local migrations directory" while another repo's versions
are on the database; (3) every Sudoku object is prefixed `sudoku_`, Brainstack's
`rate_limit_*` is not reused; (4) Supabase's anonymous sign-in rate limit stays on, Turnstile
is a later mockup item; (5) anonymous sign-in and every migration apply on his go, each time.

Then, on the owner's "Build it": the online leaderboard is built on `dev` with nothing live,
adding `@supabase/supabase-js`.

## 2026-12-04 — Keepalive fixed first; each repo fetches the shared history before it pushes

- **Brainstack's `keepalive` policy is fixed before anonymous sign-in goes on** (owner: "Fix
  it first"). Nothing reads it with a user session, so the fix drops the policy and revokes
  `authenticated`'s access, as a Brainstack migration applied from Brainstack's repo, by its
  session or the owner — never from here. Declined: leaving anonymous players able to read
  the last-ping time.
- **Shared migration history: fetch before each push** (owner: "Fetch before each push").
  Before every `supabase db push`, each repo runs `supabase migration fetch --remote`, which
  copies the other repo's applied migrations into its own `supabase/migrations/`; the copies
  are never edited. Brainstack's next push needs the same step. Declined: Brainstack's repo
  pushing every migration until an arcade repo exists.

## 2026-12-04 — `rules/options/credit.md` copied in

The *Rules* line has declared `credit` since adoption, but the option's file was never copied.
Copied from the installed fleet plugin (v4.1.0, identical to `.claude/fleet/`'s copy); read
on demand, never imported (§SCOPE).

## 2026-12-04 — Sudoku's migration renamed to `20261204180000`

Brainstack's keepalive fix landed as `20261204120000_keepalive_server_only.sql`, the same
version as Sudoku's `20261204120000_sudoku_scores.sql`. The CLI keys migrations by version,
so with that version already in the shared history `db push` would treat Sudoku's as applied
and never create the table. Sudoku's was not applied anywhere, so it was renamed (`git mv`)
to a later version. In a shared project, pick a version no other repo has used: check the
remote history (`migration list`) before naming a new one.

## 2026-12-04 — Other repos' migrations stay local and untracked

The owner, through the studio manager after its audit: "Untrack it from now". `migration fetch
--remote` had put Brainstack's private schema (its init and keepalive migrations, 342 lines)
into this **public** repo in `210743f`. Both files were untracked with `git rm --cached` and
kept on disk, so `db push` still sees the whole shared history (dry run: up to date).
`.gitignore` now ignores `supabase/migrations/*` except `*_sudoku_*.sql`, so later fetches
stay local. **Every Sudoku migration's name carries `_sudoku_`**, or git ignores it. What is
already in history stays: no rewrite, the owner chose "from now on".

## 2026-12-04 — Releases fast-forward `master` to `dev`; `master` protected

At the first `git CPR`, `CLAUDE.md` named no release method. The owner chose
**"Fast-forward"**: `git push origin dev:master`, no merge commit and no squash, so the two
branches stay identical after each release and `dev` never has to merge `master` back. Offered
instead: a squash pull request, a merge pull request. Branch protection, raised again at this
release as the owner asked: **"Protect master"**: no force pushes, no deletion. No required
pull request or check, so the fast-forward still lands (reverses "branch protection, not now"
of the entry "CI gates, yes; branch protection, not now").
