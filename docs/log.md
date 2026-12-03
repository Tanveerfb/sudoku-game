# Sudoku — session log

*History: what happened in each session, newest first. **Nothing loads this file by default**
(`project-rules.md` §DOCS) — `docs/STATUS.md` holds what is true now, and `relay` reads only
the newest entry here. Written by the `checkpoint` skill.*

*__Mark what died:__ when a session deletes or replaces something an older entry describes,
that entry gets `**RETIRED — <what replaced it>, commit <hash>**` as its first line.*

*__Fold at ~800 lines:__ move the oldest entries **verbatim** to
`docs/archive/log-<YYYY-MM>.md`, each leaving a one-line stub here with a link.*

---

### 2026-12-04 (1st session) — audit and adoption of the fleet standard

The adoption commit on `dev`, pushed; `dev` builds a Vercel preview and does not deploy to
production.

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
(`core.hooksPath`), `.gitattributes`, and the fleet skill copies and hooks. **No code
changed.**

**The mistake worth keeping.** The brief described a Firebase leaderboard. The code had
none. A dependency in `package.json` is not evidence a feature exists — check the imports.
