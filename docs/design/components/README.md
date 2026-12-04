# Locked component designs — Ink and moss (2026-12-04)

The component round (`rules/web.md` §SHADCN), three rounds, each component picked by the owner
from three options shown in every state, dark first with a light strip. **Binding** for the
build: the picked option is the design; the others on each canvas are not.

The files are the Design-canvas source of each round (`.dc.html` components render inside the
canvas, not as plain pages), copied at the end of the round. Live canvases are private to the
owner.

| Round | Canvas | Component | Picked |
| --- | --- | --- | --- |
| 1 | https://claude.ai/artifact/4DdRkyftfnLAEJdnf5mxaK · `round-1/` | Board (signature) | **C · Ink brush** — `Main.dc.html` |
| | | Number keys | **C · Ink rule** — `Keys.dc.html` |
| | | Buttons | **A · Moss slab** — `Buttons.dc.html` |
| 2 | https://claude.ai/artifact/G3CZwwZJZw7bGKvnkZXAXR · `round-2/` | Dialogs | **B · Bottom sheet** — `Main.dc.html` |
| | | Toasts | **B · Paper slip** — `Toasts.dc.html` |
| | | Difficulty picker, leaderboard tabs | **C · Brushed tabs** — `Select.dc.html` |
| | | Nickname input | **B · Brushed line** — `Inputs.dc.html` |
| 3 | https://claude.ai/artifact/FiZHLVdKSCuujW31kKnZ52 · `round-3/` | Header and navigation | **B · Brushed mark** — `Main.dc.html` |
| | | Leaderboard list, activity log, best card | **B · Brushed list** — `Lists.dc.html` |
| | | Empty, loading, error | **B · Ensō** — `Empty.dc.html` |

Where a picked option's artboard notes something about behaviour (confirm before switching
games, toasts also kept in the Activity log, loading never spins), that is part of the design.
The reasons and the options that lost are in `decisions.md`.
