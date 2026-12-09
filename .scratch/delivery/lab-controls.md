# Queue: combobox chip limit and the trading lab's controls

Sources: the owner's decision of 2026-12-09 on the combobox chip limit
(item 1), and the trading lab's handoff "fixes and new controls from the
trading lab", which the owner passed in on 2026-12-09 (items 2 to 5).
Branch: `lab-controls`. The lab's sources are in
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
- Status: in progress.
- Times: started 2026-12-09 13:17.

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
- Status: in progress.
- Times: started 2026-12-09 13:18.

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
- Status: in progress.
- Times: started 2026-12-09 13:18.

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
- Status: agreed.

### 5. A height cap on `DialogContent`

- Decision: open for the owner: the cap
  (`max-h-[calc(100%-2rem)] overflow-y-auto`, from the lab's
  `scrolling-dialog-content.tsx`) as a default of `DialogContent`, or an
  option.
- Depends on: the owner's answer.
- Status: waiting on the owner.
