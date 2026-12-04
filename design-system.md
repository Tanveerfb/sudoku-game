# Design system — Sudoku

The motif, and the rules every visual change is checked against (`rules/ui.md` §DESIGN).
Maintained by whoever changes the look, in the same commit. **The tokens live in
`src/styles/globals.css`** (set 2026-12-04): the scheme values in `:root` (light) and `.dark`,
exposed by `@theme` as utilities. Use the utility, never the hex, in a component (§STYLING).

## Motif

**Japandi — Ink and moss** — a suggested variant of the Zen garden family: Zen garden's calm,
darker and inkier, moss green as the one accent. Chosen 2026-12-04 via *show me* (four sample
tiles: Zen garden, Notebook, Editorial, Deep space), then the variant; see `decisions.md`.
Locked mockup: `docs/design/motif/` (README there).

- **Signature elements:**
  - **Raked lines** — a very faint horizontal line every 10 px across the page ground. Ground
    only, never behind board digits or body text.
  - **Ink-wash board** — the board sits on a soft radial wash of moss, framed by heavier box
    lines and a deep, soft shadow (dark) or a light lift (light).
  - **Serif digits** — Shippori Mincho for the title, clues (700) and the player's entries
    (500, moss). Everything else is Inter.
  - **Ripples** — concentric rings, like a stone dropped in raked sand, for the solved moment
    and for empty states. Static.
  - **Moss, once** — the accent marks the player's own numbers, the selected cell, the primary
    button and the hint. Nothing else is coloured.
- **Off-limits:**
  - Texture behind text, and any motion in the ripples or raked lines (§MOTION; none is
    planned, so `prefers-reduced-motion` has nothing to stop).
  - Colour alone for state: a wrong number is also wavy-underlined; the selected cell also has
    a ring; a selected tab also has an underline.
  - A second accent, gradients beyond the board wash, glow.
  - Handwritten or display fonts in body text.
- **Colour schemes:** both; **dark is the default** (owner, 2026-12-04). Light is "paper":
  the same layout, ink on warm paper.
- **Palette sources:** not universe-inspired.

## Tokens

| Token (utility) | Role | Dark | Light |
| --- | --- | --- | --- |
| `ground` | page background | `#121412` | `#f1eee6` |
| `surface` | buttons, panels, cards | `#1b1e1a` | `#faf8f2` |
| `cell` | board cell | `#1a1d19` | `#fbfaf6` |
| `cell-peer` | row, column, box of the selection | `#22271f` | `#eeeadf` |
| `cell-same` | same number as the selection | `#2c2c22` | `#ece4cc` |
| `cell-selected` | selected cell (+ 2 px `moss` ring) | `#2b3524` | `#e0e8d3` |
| `line` | thin cell lines, dividers | `#2e342b` | `#ddd6c6` |
| `line-strong` | control outlines (buttons, inputs, keys) | `#656b5f` | `#8e897c` |
| `box-line` | 3×3 boxes, board edge | `#6a7563` | `#6f6a5a` |
| `ink` | text | `#e9e6dc` | `#1f211c` |
| `ink-muted` | secondary text, notes | `#a3a796` | `#5d5f52` |
| `moss` | the one accent | `#8fb07a` | `#476638` |
| `on-moss` | text on moss | `#121412` | `#f7f5ee` |
| `wrong` | a wrong number (+ wavy underline) | `#e8957f` | `#a3402b` |
| `rake` | the raked lines on the ground | `rgba(233,230,220,0.025)` | `rgba(31,33,28,0.035)` |

The shadcn names point at these: `background` → ground, `foreground` → ink, `card` and
`popover` → surface, `primary` → moss, `muted` and `accent` → cell-peer, `destructive` →
wrong, `border` → line, `input` → line-strong, `ring` → moss.

`line-strong` differs from the locked mockup (`#424a3e` dark, `#bdb6a5` light): those gave
control outlines 2.01:1 and 1.74:1, under the 3:1 a control boundary needs. Changed on the
owner's yes, 2026-12-04 (`decisions.md`).

**Type:** `font-sans` Inter 400/500/600 for everything; `font-display` (and `font-heading`,
which shadcn's card and dialog titles use) Shippori Mincho 500/600/700 for the title,
headings and board digits. `text-digit` = `clamp(1.125rem, 5vw, 1.75rem)` for board digits,
`text-note` = `clamp(0.5625rem, 2.6vw, 0.75rem)` for notes — the old 7 px notes are gone.
`font-mono` is still Geist Mono, only for the timer and rules table until the component
round.

**Shape and size:** `rounded-*` from `--radius` 4 px; `rounded-sheet` 14 px for the bottom
sheet. `h-touch` 44 px is the smallest control; `h-key` 52 px number keys on a phone,
`h-key-lg` 64 px in the desktop pad.

**Theme:** dark by default for everyone (`defaultTheme="dark"`, system preference not
followed); the toggle switches and the choice is kept. Browser chrome and the installed-app
colours are `#121412`.

### Text on colour, checked 2026-12-04

WCAG 2 ratios, computed exactly by a script from the token hexes. Text needs 4.5:1, control
boundaries 3:1.

| Pair | Dark | Light |
| --- | --- | --- |
| ink on ground | 14.82 | 14.01 |
| ink-muted on ground | 7.51 | 5.62 |
| ink-muted on surface | 6.84 | 6.13 |
| ink-muted (notes) on cell-peer | 6.19 | 5.42 |
| moss on cell | 7.02 | 6.23 |
| moss on cell-peer | 6.28 | 5.42 |
| moss on cell-selected | 5.29 | 5.16 |
| moss on cell-same | 5.81 | 5.13 |
| ink on cell-same | 11.28 | 12.79 |
| wrong on cell | 7.32 | 6.05 |
| wrong on cell-peer | 6.56 | 5.25 |
| on-moss on moss | 7.63 | 5.97 |
| box-line on cell (boundary) | 3.52 | 5.18 |
| line-strong on ground (boundary) | 3.37 | 3.01 |

## Components

The registry is `components.md`. Every component there still has the stock shadcn look; the
component round (§SHADCN) redesigns them in this motif, after the owner asks for it.
