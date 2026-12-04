# Components — Sudoku

The registry of interface pieces (`rules/ui.md` §COMPONENTS). **An index, not a source of
truth:** check it against the filesystem before building anything, and add what you build in
the same commit. Verified against `src/` on 2026-12-04, after the kit was built.

Every piece below is drawn for **Ink and moss** from the locked kit (`design-system.md` →
*Component kit*, designs in `docs/design/components/`). Behaviour comes from Base UI.

## Shared — `src/components/`

| Piece | File | What it is | Whose pick |
| --- | --- | --- | --- |
| Button | `ui/button.tsx` | Moss slab: `default` (moss), `outline`, `text`, `ghost` (header icons), `hint` (dashed moss), `toggle` (moss when pressed); sizes default 44 px, `lg` 48 px, `icon`; `width="full"`; `loading` | owner, round 1 A |
| Sheet | `ui/sheet.tsx` | every dialog: bottom sheet with grab handle and swipe-down on a phone, centred panel from `sm`; backdrop, Escape, focus trap (Base UI Drawer); optional `above` decoration | owner, round 2 B |
| Toaster, `showSlip` | `ui/sonner.tsx` | paper slips from under the header: icon and brush stroke in the message's colour, solve in the serif, dismiss button (`sonner` places and announces) | owner, round 2 B |
| BrushedTabs | `brushed-tabs.tsx` | a few words as a radio group, the chosen one underlined with a brushed moss stroke (Base UI RadioGroup). Used by the game's difficulty and the leaderboard | owner, round 2 C |
| BrushStroke | `brush-stroke.tsx` | the hand-drawn strokes, one drawing each: `underline`, `title`, `separator`, `slip`; colour from `currentColor` | motif |
| Enso | `enso.tsx` | the open moss circle | owner, round 3 B |
| EmptyState | `empty-state.tsx` | ensō, what is missing, what to do next, an optional action | owner, round 3 B |
| BrushedList, BrushedListItem, BrushedListSkeleton | `brushed-list.tsx` | one line per entry with a brushed separator (lead, body, end); placeholder rows with rounded ends and a slow fade that stops for reduced motion | owner, round 3 B |
| BrushedInput | `ui/brushed-input.tsx` | a text field on a brushed line that turns moss on focus; label, help or error with an icon, a count near the limit | owner, round 2 B |
| ErrorBoundary | `error-boundary.tsx` | catches a failing subtree and shows `fallback(error, reset)`; `resetKey` clears it | infrastructure |
| ThemeProvider | `theme-provider.tsx` | `next-themes` provider, class strategy | June 2026 build |
| ThemeToggle | `theme-toggle.tsx` | icon-only light/dark switch, 44 px ghost button, named for screen readers | June 2026 build, restyled |
| ServiceWorkerRegistration | `service-worker-registration.tsx` | registers `public/sw.js` in production; clears it in dev | June 2026 build |

**Who turns what on:** BrushedTabs in the game asks the page before switching (the confirm
sheet); on the leaderboard it switches at once. Button `hint` is the game's alone.

## The game — `src/games/sudoku/components/`

| Piece | File | What it is | Whose pick |
| --- | --- | --- | --- |
| SiteHeader | `site-header.tsx` | brushed-mark header: title with a brush stroke; Activity, Leaderboard (icons with tooltips on a phone, words from `sm`), theme; current page brushed moss | owner, round 3 B |
| SudokuBoard | `sudoku-board.tsx` | the ink-brush board: thin cell lines, brushed 3×3 boxes and edge (one SVG), moss wash and shadow; focus follows a keyboard move | owner, round 1 C |
| SudokuCell | `sudoku-cell.tsx` | one cell as a labelled button (one tab stop for the board): clue, moss entry, wavy wrong, notes, hint dot, ensō selection, dashed focus | owner, round 1 C |
| NumberPad | `number-pad.tsx` | ink-rule keys: serif digit over a moss rule that shortens as it is placed; row of 9, 3×3 from `pad`; notes mode small and offset; all placed struck through | owner, round 1 C |
| GameControls | `game-controls.tsx` | difficulty (BrushedTabs), New game, the clock | locked mockup |
| PlayStatus, PlayActions | `play-actions.tsx` | mistakes and undos left; Erase, Undo, Notes (toggle), Hint, the keyboard line, How to play | locked mockup |
| ContinueSheet, ConfirmNewGameSheet, SolvedSheet | `game-sheets.tsx` | continue the saved game; ask before losing a game under way; solved, with ripples above | locked mockup, round 2 |
| RulesSheet | `rules-sheet.tsx` | How to play, as a text button and a sheet | locked kit |
| PostScoreForm | `post-score-form.tsx` | on the solved sheet: nickname (remembered), Post my time with pending and error states, Skip; a `TODO` marks where the arcade-account link will go | locked mockup, round 2 B |
| OnlineBoard | `online-board.tsx` | the online top ten for a difficulty: brushed list of name and time (top three moss, your row marked), loading rows, ensō when empty, the error in words with Try again | owner, round 3 B |
| ActivitySheet | `activity-log.tsx` | this game's messages as a brushed list, newest first; ensō when empty | owner, round 3 B |

## Pages — `src/app/`

| Page | File | Uses |
| --- | --- | --- |
| Layout | `layout.tsx` | SiteHeader, the credit footer, Toaster |
| Game | `page.tsx` | GameControls, SudokuBoard, PlayStatus, NumberPad, PlayActions, the three game sheets |
| Leaderboard | `leaderboard/page.tsx` | BrushedTabs, OnlineBoard, then this device's best time with a moss stroke and a BrushedList |
| Error | `error.tsx` | the route-level fallback: ensō, what happened, Try again |
