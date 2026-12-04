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
  are written from the browser"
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

Geist (sans) was dropped for Inter, the mockup's body font. Geist Mono stays for the timer and
rules table until the component round. The unused shadcn sidebar and chart variables were
removed.
