# Design system — Sudoku

The motif, and the rules every visual change is checked against (`rules/ui.md` §DESIGN).
Maintained by whoever changes the look, in the same commit. **Tokens are not set yet**: the
values below are the locked mockup's, recorded so nobody invents others; they move into
`@theme` in `src/styles/globals.css` when the owner asks for tokens.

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

## Values in the locked mockup

Not tokens yet. Names are the ones the mockup uses.

| Role | Dark | Light |
| --- | --- | --- |
| ground | `#121412` | `#f1eee6` |
| surface (buttons, panels) | `#1b1e1a` | `#faf8f2` |
| cell | `#1a1d19` | `#fbfaf6` |
| peer cell (row, column, box of the selection) | `#22271f` | `#eeeadf` |
| same number as the selection | `#2c2c22` | `#ece4cc` |
| selected cell | `#2b3524` + 2 px moss ring | `#e0e8d3` + 2 px moss ring |
| line | `#2e342b` | `#ddd6c6` |
| strong line (controls) | `#424a3e` | `#bdb6a5` |
| box line (3×3, board edge) | `#6a7563` | `#6f6a5a` |
| text | `#e9e6dc` | `#1f211c` |
| muted text, notes | `#a3a796` | `#5d5f52` |
| accent (moss) | `#8fb07a` | `#476638` |
| on accent | `#121412` | `#f7f5ee` |
| wrong number | `#e8957f`, wavy underline | `#a3402b`, wavy underline |
| raked line | `rgba(233,230,220,0.025)` | `rgba(31,33,28,0.035)` |

**Type:** Shippori Mincho 500/600/700 (title, digits, headings); Inter 400/500/600 (everything
else). Digits on the board scale `clamp(18px, 5vw, 28px)`; notes `clamp(9px, 2.6vw, 12px)` —
the old 7 px notes are gone.

**Sizes:** every control at least 44 px high; number keys 52 px on a phone, 64 px in the 3×3
desktop pad. Corner radius 4 px on controls, 14 px on the bottom sheet.

### Text on colour, checked 2026-12-04

Ratios by the WCAG 2 formula, computed by hand from the hexes (no contrast tool run yet).

| Pair | Dark | Light |
| --- | --- | --- |
| text on ground | ~15:1 | ~14:1 |
| muted on ground | ~7.4:1 | ~5.6:1 |
| moss digit on cell | ~7.0:1 | ~6.2:1 |
| moss digit on selected cell | ~5.2:1 | ~5.2:1 |
| wrong digit on cell | ~7.7:1 | ~5.8:1 |
| on-accent on moss button | ~7.5:1 | ~6.0:1 |

## Components

The registry is `components.md`. Every component there still has the stock shadcn look; the
component round (§SHADCN) redesigns them in this motif, after the owner asks for it.
