# Queue: Playground stories

Source: the trading lab's handoff "a Playground story for interactive
controls", with the owner's decisions of 2026-12-09. Branch:
`story-playgrounds`. Implementers run up to 8 at once.

## Shared decisions

These apply to every story item.

- **Playground:** each interactive control's story file has a story named
  `Playground` as its first export. In it the control works as on a page,
  and its settings are args that Storybook's Controls panel edits. Add
  `argTypes` where Storybook's inference gives no usable control, such as a
  select for a closed set of values.
- **Held value through `useArgs`:** a value the control holds, including an
  overlay's or menu's `open`, is an arg, passed as the controlled prop, and
  every change is written back with `useArgs` from `storybook/preview-api`
  (Storybook's documented "Setting args from within a story"). So the
  control and the panel always show the same value. Input group,
  pagination, menubar and toast hold no single value, so their Playground
  takes settings only.
- **No React hooks beside Storybook's:** Storybook's docs forbid mixing its
  hooks with React's (`useState`, `useEffect`, `useRef`) in one render
  function. A story that needs React state moves it into a small inner
  component that the render function returns, or keeps it in args.
- **Own story or not:** a state gets its own story when it looks or behaves
  differently and no `play` story already ends in it, such as disabled,
  invalid, vertical, a range, several accordion items open, or a pattern.
  Looks from a closed set (`variant`, `size`) share one looks grid story,
  not one story each. Values along a scale (`min`, `max`, `step`, a count),
  label text and placement (`side`, `align`) are left to the Playground.
- **Renaming:** a generic first story that only passes args through, with
  no `play` or a trivial one, becomes the Playground. A generic first story
  with a `play` that checks behavior keeps its test, renamed for what
  `play` does (as in `CallsOnClickWhenClicked`), and a separate Playground
  is added.
- **Checks:** no removal drops a `play` test that checks distinct behavior.
  A story's name stays true of what it shows after `play`.
- **Model:** story items run on the middle tier (Sonnet), because each file
  needs judgment; reviews on Opus. The rule item runs on the cheapest tier
  (Haiku), a contained docs change; review on Sonnet, plus Opus as the
  trial's second review.

## Items

### 1. Record the rule in `docs/conventions/library.md`

- Decision: add a "Playground" subsection or paragraphs beside "Story
  groups" stating the shared decisions above as rules for future stories:
  which controls are interactive (those a user drags, types in, clicks or
  picks from; pure displays such as badge, separator, skeleton get none),
  the Playground first, held values through `useArgs`, no React hooks
  beside Storybook's, and when a state gets its own story (states, looks
  grid, scales/text/placement to the Playground, a generic first story with
  a real `play` keeps its test under a name for what it does). Keep the
  existing writing style of the file.
- Footprint: `docs/conventions/library.md`.
- Depends on: none.
- Status: agreed.

### 2. Actions

- Decision:
  - button: remove `Outline`, `Secondary`, `Ghost`, `Destructive`, `Link`,
    `Small`, `Icon`, `Disabled` (covered by `AllLooks`). Keep `Pressed`,
    `AllLooks`, `AsLink`. Rename `Default` for its click test, such as
    `CallsOnClickWhenClicked`, and add a Playground.
  - icon-button: remove `Small`, `Named`. Merge `Filled` and `Ghost` into
    one looks grid. `Default` as button's. Keep `Danger`, `Disabled`,
    `Pressed`. Add a Playground.
  - toggle: `Default` becomes Playground. Remove `Small`, `Large`,
    `Pressed` (`PressedWhenClicked` ends pressed).
  - toggle-group: `Default` becomes Playground. Remove `Small`. Add a story
    for single selection (`multiple: false`).
- Footprint: `stories/icon-button.stories.tsx`,
  `stories/ui/button.stories.tsx`, `stories/ui/toggle.stories.tsx`,
  `stories/ui/toggle-group.stories.tsx`.
- Depends on: none.
- Status: agreed.

### 3. Inputs, part 1

- Decision:
  - input: `Empty` becomes Playground. Remove `Filled`.
  - textarea: `Empty` becomes Playground. Keep `Filled` (height grows).
  - native-select: `Default` becomes Playground. Remove `Small`.
  - select: `Placeholder` becomes Playground. Remove `Small`. Add
    `Invalid` (`src/ui/select.tsx` styles `aria-invalid`).
  - checkbox: `Unchecked` becomes Playground. Remove `Checked`.
  - radio-group: `Default` becomes Playground. Add `Invalid`.
  - switch: `Off` becomes Playground. Remove `On`, `Small`.
  - slider: keep `Single` renamed for its keyboard test; add a Playground.
- Footprint: the eight files in `stories/ui/`.
- Depends on: none.
- Status: agreed.

### 4. Inputs, part 2

- Decision:
  - combobox: keep `Basic` renamed for its test; add a Playground. Add
    `Invalid`.
  - date-field: `Default` becomes Playground; the `Typing` story's local
    state moves to `useArgs` where it is the held value.
  - calendar: keep `Single` renamed for its test; add a Playground.
  - input-group: add a settings-only Playground.
  - input-otp: `Empty` becomes Playground. Keep `LettersAndDigits`.
  - Keep input `NumberField` (item 3's file is not touched here).
- Footprint: `stories/date/date-field.stories.tsx`,
  `stories/ui/combobox.stories.tsx`, `stories/ui/calendar.stories.tsx`,
  `stories/ui/input-group.stories.tsx`, `stories/ui/input-otp.stories.tsx`.
- Depends on: none.
- Status: agreed.

### 5. Overlays

- Decision: each gets a Playground with `open` through `useArgs`, and
  `side` and `align` where the control has them.
  - dialog, alert dialog: add a Playground.
  - sheet: remove `OpenAtLeft`, `OpenAtBottom`.
  - drawer: remove `OpenAtRight`. Keep `OpenWithSnapPoints`.
  - popover: remove `OpenAtStart`.
  - hover-card: remove `OpenAtRight`.
  - tooltip: remove `Open`; the Playground's text arg covers long text.
- Footprint: `stories/ui/{dialog,alert-dialog,sheet,drawer,popover,hover-card,tooltip}.stories.tsx`.
- Depends on: none.
- Status: agreed.

### 6. Menus and navigation

- Decision:
  - dropdown-menu, context-menu, navigation-menu, menubar: `Closed` becomes
    Playground, with the open state or value through `useArgs`; menubar's
    is settings only.
  - tabs: `Default` becomes Playground. Remove `VerticalLine`.
  - sidebar: remove `AtTheRight`. Merge `Floating` and `Inset` into one
    variants story. Add a Playground.
  - command: add a Playground. pagination: add a settings-only Playground.
- Footprint: `stories/ui/{dropdown-menu,context-menu,navigation-menu,menubar,tabs,sidebar,command,pagination}.stories.tsx`.
- Depends on: none.
- Status: agreed.

### 7. Data display, feedback, layout and chat

- Decision:
  - carousel: `OneAtATime` becomes Playground.
  - virtual-list: `Huge` becomes Playground. Remove `Short`.
  - toast: add a settings-only Playground.
  - resizable: `Horizontal` becomes Playground.
  - collapsible: `Closed` becomes Playground. Remove `Open`.
  - accordion: `Closed` becomes Playground. Remove `OneOpen`. Keep
    `SeveralOpen`.
  - message-scroller: `AtTheLatestMessage` becomes Playground. Remove
    `FromTheStart`.
  - questionnaire: `Default` becomes Playground. Keep `WithShortcuts`.
- Footprint: `stories/virtual-list.stories.tsx`,
  `stories/ui/{carousel,toast,resizable,collapsible,accordion,message-scroller,questionnaire}.stories.tsx`.
- Depends on: none.
- Status: agreed.

### 8. Handoff to the trading lab

- Decision: once items 1 to 7 are integrated, the main session writes a
  handoff for applying the same story rules to the trading lab's stories.
- Depends on: 1 to 7.
- Status: agreed.
