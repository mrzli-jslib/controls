# Queue: a header for VirtualList

From a handoff from trading-lab (its filter results need a wide, table-like
list whose header scrolls sideways with the rows). Props chosen by the owner
on 2026-12-18.

## 1. Header, content width and a findable box for `VirtualList`

- **Decision:**
  - `header?: ReactNode` on `VirtualListProps`: drawn inside the scrolling
    box above the rows, sticky at the box's top while the rows scroll
    vertically, and moving sideways with the rows.
  - `contentClassName?: string`: the classes of the box that holds the header
    and the rows, which share its width, such as `w-[50rem]` or
    `w-max min-w-full`, so the box scrolls in both directions when it is wider
    than the box. Rows keep taking the full width of that content box.
  - The list measures the header's height (ResizeObserver, as `FadingScroll`
    follows its content); no height prop. The drawn window (`windowOf`) and
    scrolling the selected row into view (`scrollTopToReveal`) use the box's
    height minus the header's, so the selected row never sits under the
    header.
  - `data-slot='virtual-list'` on the scrolling box, documented as the way to
    find it, such as in a test.
  - Unchanged without a header or content class: same look and behavior.
  - Documented in the doc comment, props, `docs/controls/data.md`, with a
    story (a wide list with a header in a narrow box) and component tests.
- **Model:** middle tier (Sonnet), a feature across the component, tests,
  story and docs with no open design question. Review on Opus.
- **Footprint:** `src/virtual-list.tsx`, maybe `src/virtual-window.ts`,
  `test/component/virtual-list.test.tsx`, `stories/virtual-list.stories.tsx`,
  `docs/controls/data.md`, maybe the screenshot tests and images.
- **Depends on:** none.
- **Status:** in progress.
- **Commits:**
- **Times:** started 2026-12-18 14:32.
- **Measurements:**
