# Queue: combobox chip limit and the trading lab's controls

Sources: the owner's decision of 2026-12-09 on the combobox chip limit
(item 1), and the trading lab's handoff "fixes and new controls from the
trading lab", which the owner passed in on 2026-12-09 (items 2 to 5).
Branch: `lab-controls`.

Final state: every item integrated and its checks rerun on the branch.
Story and component tests flaked a few times while several `verify` runs
shared the machine. The lab's sources are in
`/home/mrzli/projects/personal/mrzli/trading-lab/libs/fe/controls/src/`.

## Items

### 1. `ComboboxChipList` with an optional `limit`

- Decision: a new export, `ComboboxChipList`, used inside `ComboboxChips`
  in place of the hand-written `ComboboxValue` mapping. Its child is a
  function from a picked value to its `ComboboxChip`. Without `limit` it
  renders a chip for every picked value. With `limit={n}` it renders the
  first n chips and a "+K" chip for the K hidden ones, and every chip while
  the field (the chips' box, including its input) has focus, as MUI's
  `limitTags` does, so each pick can still be seen and removed. Clicking
  the field focuses it, which expands the list. The "+K" chip has an
  accessible name that says how many more are picked. The README, the
  JSDoc examples of `ComboboxChips` and the combobox stories use
  `ComboboxChipList` (a Playground setting for `limit` and a story with a
  `play` test of the collapsed and expanded states), with component tests.
  Fit-to-width is backlog 8, not this item.
- Model: opus (a new public interface with focus and accessibility
  behavior left to settle); review opus.
- Footprint: `src/ui/combobox.tsx`, `src/index.ts` if it lists exports,
  `README.md`, `stories/ui/combobox.stories.tsx`,
  `test/component/ui/combobox.test.tsx`.
- Depends on: none.
- Status: integrated.
- Commits: 3cd8d90, ae2f382, 4bfce3d, ea64483.
- Times: started 2026-12-09 13:17, integrated 2026-12-09 13:54; implementer 17 min, two fix rounds 11 and 3 min.
- Measurements: implementer opus, no restarts; first full verify passed. Its Opus review: 1 major (popup press re-expanded), fixed. Main session's Opus review: 1 major (focus leaving from the popup), 2 minor, 1 nit, fixed by the implementer; its Opus review of that fix: 2 minor, 2 nits, applied as suggested. ~264k tokens.

### 2. A sticky table header whose bottom line stays

- Decision: `TableHeader` gets a `sticky` boolean prop (the library's way
  for an on/off look, rather than a second component). With it, the heads
  stick to the top of the scrolling container and the line under them is
  drawn as an inset shadow on each head, so it stays while rows scroll
  (the row border collapses into the table's grid and scrolls away), with
  the lab's muted head look. Port from the lab's
  `sticky-table-header.tsx`. Handle a header of several rows, or document
  that it suits one row. The table's `StickyHead` story uses the prop.
  README and tests.
- Model: sonnet; review opus.
- Footprint: `src/ui/table.tsx`, `README.md` (Table), table story and test.
- Depends on: none.
- Status: integrated.
- Commits: 4ea936f, 13cec58, 03aaf6b.
- Times: started 2026-12-09 13:18, integrated 2026-12-09 13:31; implementer 3 min, Opus fix 7 min.
- Measurements: implementer sonnet, no restarts; first verify failed (format). Opus review: 2 major (doubled line; per-th sticky limits to one row), 1 minor, 1 nit; Opus fixer made the whole thead sticky; its Opus review: 1 minor, 2 nits, fixed. First integration verify hit a select flake under load; rerun passed. ~88k + 103k tokens.

### 3. `Slider`: a visible track, value text and thumb labels

- Decision: `Slider` gains, from the lab's `range-slider.tsx`: a track that
  stands out on dark pages (the lab's `bg-muted-foreground/40`, `h-1.5`, in
  place of `bg-muted`, `h-1`), for every slider; a value text for screen
  readers per thumb (the lab's `getThumbAriaValueText`, through Base UI's
  `getAriaValueText`); and a label above a thumb while it is hovered,
  dragged or focused (the lab's `getThumbLabel`, built with
  `SliderPrimitive.Value`). Check the slider stories in light and dark.
  README, stories (Playground settings), tests.
- Model: sonnet; review opus.
- Footprint: `src/ui/slider.tsx`, `README.md` (Slider), slider story and
  test.
- Depends on: none.
- Status: integrated.
- Commits: e550fe5, b320f5a.
- Times: started 2026-12-09 13:18, integrated 2026-12-09 13:24; implementer 5 min.
- Measurements: implementer sonnet, no restarts; first verify failed (format, lint, a hover test). Opus review: 2 minor, 2 nits; fixed as suggested; 1 nit open (no drag test). Dark-theme look of the track not checked by eye. ~72k tokens.

### 4. `SortableHead`, `DraftField` and `TextButton`

- Decision: add the lab's three controls as they are, by this library's
  conventions, story groups and the Playground rule, each with README,
  stories and tests: `SortableHead` (`sortable-head.tsx` and
  `sort-directions.ts`: a table head holding a ghost button with a
  direction arrow, `aria-sort`, room kept for the arrow), `DraftField`
  (`draft-field.tsx`: an `Input` that applies its text on Enter or blur and
  puts the applied text back on Esc), `TextButton` (`text-button.tsx`: a
  `type="button"` button that reads as the text around it, underlined on
  hover). Where `DateField` repeats `DraftField`'s pattern, report it as a
  possible follow-up rather than changing `DateField`.
- Model: sonnet; review opus.
- Footprint: new files in `src/`, `src/index.ts`, `README.md`, new
  stories and tests; table story and README section.
- Depends on: 1 (`src/index.ts`), 2 (table).
- Status: integrated.
- Commits: 00a20b5, dde364d, a092dc2, cb58e49, 0edf3db, ff247f0.
- Times: started 2026-12-09 13:55, integrated 2026-12-09 14:02, 7 min; implementer 6 min, fix 1 min.
- Measurements: implementer sonnet, no restarts; first verify failed (lint). Opus review: 2 minor, 2 nits; M1 (disabled TextButton look) and N1 fixed as suggested, M2 fixed, N2 open. DateField cannot build on DraftField without changing its interface. ~136k tokens.

### 5. A height cap on `DialogContent`, with a scrolling body

- Decision (owner, 2026-12-09): the cap is a default. `DialogContent` stops
  at the window's height (`max-h-[calc(100%-2rem)]`, from the lab's
  `scrolling-dialog-content.tsx`) and scrolls as a whole when needed. A
  caller sets another maximum height with a class (`max-h-[60vh]`), as with
  width; no prop. A new part, `DialogBody`, goes between `DialogHeader` and
  `DialogFooter`: when the dialog reaches its cap, only the body scrolls,
  and the header, the footer and the close button stay in view. A dialog
  without a `DialogBody` keeps working and scrolls as a whole. The alert
  dialog and the sheet get the same treatment (`AlertDialogBody`,
  `SheetBody`; the sheet's height is the window's already). Check that
  content that overflows the dialog without a portal is not clipped in a
  way that matters, and that the dialog, alert dialog and sheet stories
  still look right. README, stories (a long-content story per control),
  component tests.
- Model: sonnet; review opus.
- Footprint: `src/ui/dialog.tsx`, `src/ui/alert-dialog.tsx`,
  `src/ui/sheet.tsx`, `src/index.ts`, `README.md`, their stories and tests.
- Depends on: 1 to 4 (integrated).
- Status: integrated.
- Commits: 7e45366, 91ff15a, ded9021, 2f4a2fa, dd00d32.
- Times: started 2026-12-09 14:24, integrated 2026-12-09 14:40; implementer 8 min, Opus fix 7 min.
- Measurements: implementer sonnet, no restarts; first verify failed (lint, story typing, play). Opus review: 1 major (body inside a wrapper clipped the footer), 3 minor, 2 nits; Opus fixer used the direct-child variant and the `render` form, and capped top and bottom sheets; its Opus review: 1 minor, 1 nit, fixed as suggested. Sheets without a body scroll as a whole (follows from the decision). ~103k + 121k tokens.
