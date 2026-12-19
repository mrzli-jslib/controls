# Queue: a pressed button must not move its box

Source: handoff from trading-lab, "a pressed button must not move its box".

## 1. Move a pressed button's content, not its box

- Decision: `src/ui/button-variants.ts` gives every button
  `active:not-aria-[haspopup]:translate-y-px`, which moves the whole box down
  1px while pressed. In a scrolling box whose last row holds buttons flush with
  its bottom edge, that makes the box overflow by 1px while a button is held
  (trading-lab measured scrollHeight 286 against clientHeight 285); with
  overlay scrollbars the scrollbar then takes the mouse release and the click
  is lost. Replace it so the pressed feedback moves the content down 1px while
  the box's outer size and position stay the same, for example by giving the
  base class 1px of top and bottom padding and, while pressed (same
  `active:not-aria-[haspopup]:` condition), 2px top and 0 bottom. It must hold
  for every size, also when a caller's className makes the height automatic,
  and for plain text children (text nodes cannot be translated). Known and
  accepted difference: the border and background no longer move.
- Expected: `getBoundingClientRect()` of a button is the same pressed and
  released; a scrolling box whose last row holds buttons flush with its bottom
  keeps `scrollHeight === clientHeight` while one is held; the content still
  moves 1px.
- Test: a browser test holding the press long enough for the transition to
  finish (wait for the transition, hold about 1 s), checking both conditions.
- Model: Sonnet (contained repair with a stated cause, but the CSS mechanism
  needs judgment and checking in a real browser). Review on Opus.
- Footprint: `src/ui/button-variants.ts`, its tests or stories; check the
  other users of `buttonVariants` (`calendar.tsx`, `pagination.tsx`,
  `questionnaire.tsx`, `button.tsx`) and any docs that describe the pressed look.
- Depends on: none.
- Status: integrated. Callers set vertical padding through the CSS variable `--button-py` (default 1px); pressed padding derives from it; below 1px the content moves only by that value (documented in docs/controls/buttons.md).
- Commits: 0fb0d1c, 94e4a3d, bfd9fa2, b0715ec.
- Times: started 2026-12-19 11:43, integrated 2026-12-19 12:01, 18 min (includes waiting on the user); Sonnet implementer 6.4 min, Opus fix 6.9 min.
- Measurements: Sonnet, no restarts or takeovers; Opus review: 0 blocking, 1 major (fixed below), 1 minor (fixed), 2 nits; first complete verify run passed; 80k tokens. Major fixed on Opus in 1 round (101k tokens), its Opus review: 1 nit fixed, 1 nit left (no test for a --button-py between 0 and 1px). Screenshots run: no baseline changed.
