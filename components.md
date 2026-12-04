# Components — Sudoku

The registry of interface pieces (`rules/ui.md` §COMPONENTS). **An index, not a source of
truth:** check it against the filesystem before building anything, and add what you build in
the same commit. Verified against `src/` on 2026-12-04.

Every piece below still has the stock look. The **designed kit is locked** (2026-12-04,
`design-system.md` → *Component kit*, designs in `docs/design/components/`): building it
replaces these looks one by one, and each row here is updated when its piece is built.

## Shared — `src/components/`

| Piece | File | What it is | Whose pick |
| --- | --- | --- | --- |
| Badge | `ui/badge.tsx` | shadcn badge on Base UI | stock (shadcn) |
| Button | `ui/button.tsx` | shadcn button on Base UI | stock (shadcn) |
| Card | `ui/card.tsx` | shadcn card | stock (shadcn) |
| Dialog | `ui/dialog.tsx` | shadcn dialog on Base UI: backdrop, Escape, focus trap | stock (shadcn) |
| Select | `ui/select.tsx` | shadcn select on Base UI | stock (shadcn) |
| Toaster | `ui/sonner.tsx` | `sonner` toasts, themed with `next-themes` | stock (shadcn) |
| ThemeProvider | `theme-provider.tsx` | `next-themes` provider, class strategy, system default | June 2026 build |
| ThemeToggle | `theme-toggle.tsx` | icon-only light/dark switch (sun / moon) | June 2026 build |
| ServiceWorkerRegistration | `service-worker-registration.tsx` | registers `public/sw.js` in production; clears it in dev | June 2026 build |

## The game — `src/games/sudoku/components/`

| Piece | File | What it is | Whose pick |
| --- | --- | --- | --- |
| SudokuBoard | `sudoku-board.tsx` | the 9×9 grid; works out highlight, same-number and error states per cell | June 2026 build |
| SudokuCell | `sudoku-cell.tsx` | one cell: value, or a 3×3 grid of notes | June 2026 build |
| NumberPad | `number-pad.tsx` | 1–9 keys with remaining counts; Erase, Undo, Notes | June 2026 build |
| GameControls | `game-controls.tsx` | difficulty select, New game, Rules; mistakes, hint button, timer | June 2026 build |
| RulesModal | `rules-modal.tsx` | how to play, and the keyboard shortcuts | June 2026 build |
| ActivityLog | `activity-log.tsx` | header button and dialog listing this game's toasts | June 2026 build |

## Pages — `src/app/`

| Page | File | Uses |
| --- | --- | --- |
| Game | `page.tsx` | GameControls, SudokuBoard, NumberPad; continue and win dialogs inline |
| Leaderboard | `leaderboard/page.tsx` | Card, Badge, Button; its own table |
