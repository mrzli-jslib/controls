# Queue: combobox chip limit

Source: the owner's decision of 2026-12-09 (E1a in that session). Branch:
`combobox-chip-limit`.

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
