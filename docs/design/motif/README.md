# Locked motif mockup — Ink and moss (2026-12-04)

The mockup the owner locked on 2026-12-04. **Binding** for every visual change
(`project-rules.md` §OWNER): build follows it; changing it takes a new mockup round.

- **Live view:** https://claude.ai/artifact/Xfk6mph7NQWPg6Y1LDe1iV (a Design canvas, private to
  the owner). The files here are its source, copied at lock, so the design survives without the
  artifact.
- **The files** are Design-canvas components (`.dc.html`): they render inside that canvas, not
  as plain pages. `Main.dc.html` is the game screen (one component, a `scheme` prop for dark
  and light); `Phone.dc.html` and `PhoneLight.dc.html` mount it at 390 px; `Win.dc.html` is the
  solved moment with the nickname form; `Leaderboard.dc.html` is the online table and the
  device empty state. `canvas.json` places them.
- **Values** in these files are the mockup's. They become tokens only when the owner asks for
  tokens (`design-system.md`).
- Not deployed: nothing under `docs/` is served.

The sample tiles that led here (four candidates, round 1) are
https://claude.ai/artifact/LUxLo16DyDAm34fCqALa3u — drafts, never the locked design.
