# Library rules

Rules for this library only. They add to `docs/conventions/shared/` and to the
conventions of the library's type, when it has them, and override them where
they say so.

## What the library builds on

- Base UI, `@base-ui/react`, for the headless parts.
- shadcn's components, in their Base UI variant, for the basic controls.
- Lucide, `lucide-react`, for the library's own icons. An app chooses its own.
- For a control that shadcn builds on a package beyond Base UI, that package.
  A package used only inside its controls is a dependency, pinned exactly as
  the library's other dependencies are: `react-resizable-panels` for the
  resizable panels, `input-otp` for the input OTP, `embla-carousel-react` for
  the carousel, and `@shadcn/react` for the message scroller and the
  questionnaire. Every app that installs the library installs these packages,
  and an app's bundler leaves out those of the controls it doesn't import. A
  package that the app uses too is a peer dependency, which every app installs
  itself, with an exact development pin for the library's own tests, as
  `@js-temporal/polyfill` is: `recharts` (`^3.11.0`, for its
  `RechartsThemeProvider`) for the chart, whose charts the app builds with it.
  The library pins `react-is` 19, a peer of `recharts`, as a development
  dependency, so that its tests resolve the one that matches React, and
  declares no peer of it, since `recharts`' own peer asks the app for it. The
  code block takes its highlighter as a `CodeHighlighter`, a type of the
  library's own that Shiki's highlighter fits, so `shiki` is neither a
  dependency nor a peer: an app that highlights code with it installs it
  itself, and the library pins it as a development dependency for its own
  tests and stories.

The library doesn't use Radix (`radix-ui` or `@radix-ui/*`), directly or
through a dependency that brings it in, such as `cmdk`. shadcn's components in
their Radix form are built on it, so the library uses none of them. When
shadcn's Base UI variant of a component still depends on such a package, the
library builds the component on Base UI instead, as `Command` is built on Base
UI's autocomplete. `bun pm ls --all` lists no `radix-ui` or `@radix-ui/`
package.

## Which controls it adds

A consumer's needs decide which controls the library adds, not their shape.
Each control is generic, as shadcn defines it, and a consumer adapts to it
when it moves onto the library.

## Layout

- `src/ui/` holds the controls adapted from shadcn, one file per shadcn
  component, named as shadcn names it, such as `src/ui/button.tsx` for
  `vendor/shadcn/button.tsx`. A constant list or a function that a component
  file would export goes in a file of its own beside it, such as
  `button-variants.ts`, because Oxlint's `react/only-export-components` lets a
  component file export only components.
- A shadcn component that the controls use as parts, rather than one the
  library exports, is in `src/ui/` too and stays internal. There is none:
  the input group, which the command and the combobox use, is a public
  control.
- The generic controls built on them are in `src/`, and a control with helpers
  of its own in a folder, such as `src/date/`.
- `src/date/date-adapter.ts` is the only file that converts between
  react-day-picker's `Date`s and the date field's `Temporal.PlainDate`s.
- Stories and tests follow the folders of `src/`: `src/ui/button.tsx` has
  `stories/ui/button.stories.tsx` and `test/component/ui/button.test.tsx`.

## Story groups

Storybook's sidebar groups the stories by what a control is for, not by where
it came from. A story file's `title` is `<group>/<control name>`, such as
`Inputs/Switch`, with the control's name in words, the first capitalized, such
as `Inputs/Radio group`, and no two files share a title. A new control goes in the
group below that fits it, and new controls add no group of their own.

- Actions: button, icon button, text button, button group, toggle, toggle group.
- Inputs: input, textarea, native select, select, checkbox, radio group,
  switch, slider, combobox, date field, draft field, calendar, input group,
  input OTP.
- Forms: label, field, form.
- Overlays: dialog, alert dialog, sheet, drawer, popover, hover card, tooltip.
- Menus and navigation: command, dropdown menu, context menu, menubar,
  navigation menu, tabs, breadcrumb, pagination, sidebar.
- Data display: table, sortable head, virtual list, card, item, badge, avatar,
  kbd, heading, empty, chart, carousel.
- Feedback: alert, progress, skeleton, spinner, toast. Sonner is left out
  for now: its documented API is a module-level global store and it injects
  its CSS at runtime, and the library's Base UI toast covers what it does.
- Layout: separator, aspect ratio, scroll area, fading scroll, resizable,
  collapsible, accordion, direction.
- Chat: the chat pieces.

## Playground stories

An interactive control, one a user drags, types in, clicks or picks from, has
a story named `Playground` as the first export of its story file. A pure
display, such as badge, separator or skeleton, has none.

- In the Playground the control works as it does on a page, and its settings
  are args that Storybook's Controls panel edits. Where Storybook's inference
  gives no usable control, the story sets `argTypes`. Stories are in CSF 4
  (`meta.story({ ... })`, see `docs/conventions/react/testing.md`), whose args
  are the component's props. A Playground whose control needs another type
  than a prop's, such as a day as text for the Controls panel, adds args of its
  own names with `meta.type<{ args: { ... } }>().story(...)`, as the date
  field's does, because a story's args cannot change the type of a prop.
- A value the control holds, including an overlay's or menu's `open`, is an arg
  passed as the controlled prop. Each change is written back with
  `useWriteBack` from `stories/playground.ts`, so the control and the panel show
  the same value. A story that writes several args at once uses `useArgs` from
  `storybook/preview-api` itself. The `side` and `align` controls of a popup
  take their options from `POPUP_SIDES` and `POPUP_ALIGNS` there. A
  control that holds no single value, such as input group, pagination, menubar
  or toast, gets a Playground of settings only.
- Storybook's docs do not allow mixing its hooks with React's (`useState`,
  `useEffect`, `useRef`) in one render function. A story that needs React state
  moves it into a small inner component, which the render function returns.
- A state gets its own story when it looks or behaves differently and no `play`
  story already ends in it: disabled, invalid, vertical, a range value, several
  items open, a pattern. Looks from a closed set, such as `variant` and
  `size`, share one story that shows every combination as a grid, not one
  story each. Values along a scale (`min`, `max`, `step`, a count), label
  text and placement (`side`, `align`) are left to the Playground.
- A generic first story that only passes args through becomes the Playground.
  A story whose `play` checks behavior keeps its test, named for what `play`
  does, such as `CallsOnClickWhenClicked`, beside a separate Playground.

## Example data

The library is generic, so its examples use generic data: the stories, the
examples on the group pages in `docs/controls/`, the JSDoc examples and the
tests' data. Nothing in them comes from a domain such as trading or markets,
so there are no stock symbols, tickers, prices, quotes, price changes,
orders, portfolios or similar. Days and times, or arbitrary things such as
fruits, colors, frameworks or movies, are fine.

## Adapting a shadcn control

These add to `docs/conventions/react/shadcn.md`.

- The look is square, dense and compact. The corners use Tailwind's radii,
  such as `rounded-md`, never a fixed radius such as `rounded-[4px]`, so that
  they follow the theme's `--radius`, which is 0. A radius in an arbitrary
  value is the theme's formula written out, such as `calc(var(--radius)*0.8)`
  for `rounded-md`, so that it follows a `--radius` set on any ancestor, as
  Tailwind's class does, where `var(--radius-md)` holds the value worked out
  at the root; `src/theme.css` names the files that copy its formulas.
  Paddings, gaps and heights are smaller than shadcn's where shadcn's are
  generous, such as a dialog's padding or a table head's height, and each
  control's entry below records its values, such as `Progress`'s gap of 8 px.
- The classes work with Tailwind and the library's theme alone, which imports
  `tw-animate-css`, so the animation classes stay as shadcn has them, such as
  `data-open:animate-in`. The adaptation leaves out what needs another
  stylesheet, such as the utilities of `shadcn/tailwind.css`, puts explicit
  classes in place of shadcn's style hooks, the `cn-*` classes that only the
  shadcn CLI fills in, and gives a border its color, such as `border-border`,
  which shadcn sets on every element in a base style. A `data-*` variant
  matches what the attribute holds: Tailwind's `data-checked:` for Base UI's
  attribute that is there or not, and `data-[checked=true]:` for one that a
  caller sets to `"true"` or `"false"`, such as a command item's
  `data-checked`.
- A Base UI part's `className` is only a string, through `StyledProps`, since
  `cn()` merges it with the part's own classes and would drop a function.
- A part that a component renders, such as the calendar's day button, is a
  component of its own at the module's level, never one defined during a
  render, which would mount it again on every render.
- Base UI often renders a control as an element that can't be `:disabled`,
  such as the checkbox's `<span>`, so its classes dim it through
  `data-disabled:`, which Base UI documents, in place of shadcn's `disabled:`,
  which never matches it. An element after it, such as a `Label`, adds
  `peer-data-disabled:` beside shadcn's `peer-disabled:`, which still matches a
  native `<input>`.
- A class keyed on a data attribute whose value comes from a prop, such as
  shadcn's `data-horizontal:w-full`, which matches Base UI's
  `data-orientation` from the `orientation` prop, or
  `data-[variant=destructive]:text-destructive`, beats a caller's class for
  the same property, where `docs/conventions/react/styling.md` says that the
  caller's class wins. So a part that takes a `className` chooses such
  classes in code: from the prop, as `Separator` does, or from a context in
  a part that doesn't take that prop, as `ItemMedia` does. A variant for a
  state that Base UI works out itself, such as `data-checked:`,
  `data-disabled:` or a popup's `data-[side=top]:`, stays as it is, since
  the part doesn't know that state when it renders. A part that can't know
  the value, such as a group whose gap follows its items' sizes, sets a
  variable through the variant and uses it in a plain class that a caller's
  class replaces, as `ItemGroup` does. A `first:` or `last:` class beats a
  caller's class the same way, so a part whose classes follow its place
  among its siblings sets a variable under that variant and uses it in a
  plain class, as `ToggleGroupItem` does.
- A child selector, such as shadcn's `*:data-slot:self-end` or
  `*:[a]:underline`, beats the child's own class, and so a caller's class on
  the child. When the child is a part of the library, the part chooses the
  class itself from a context, or the parent sets a property that the child's
  class overrides, as `MessageContent` sets `items-end` in place of
  `self-end` on each child. When the child is a control that can sit in other
  places too, such as a `Button` in a `ButtonGroup`, and only the child's own
  merge tells its default from a caller's class, the parent sets a variable on
  the child that the child reads in a plain class of its own, with its own
  value as the fallback, as "Variables that a parent sets on its children"
  below says. When the child is the caller's own element, such
  as a link, the selector goes in `:where()`, as in
  `[:where(&>a)]:underline`, so that it adds nothing to the class's
  specificity. A class keyed on the element's own tag, such as
  `[&:where(a)]:underline`, ties with a caller's class and comes later in the
  CSS, so it goes in `:where()` as a whole, as in
  `[:where(&:is(a))]:underline`. A condition beside a state, such as shadcn's
  `has-[>a,>button]:hover:bg-muted/50`, goes in `:where()` the same way, so
  that a caller's `hover:` class wins, while a class for a state alone, such
  as a link's hover color, stays as it is.
- A `role` that shadcn sets stays where it fits the element. When an Oxlint
  rule objects to it, such as `jsx-a11y/prefer-tag-over-role`, a comment that
  says why the role fits goes above an `oxlint-disable-next-line` for that
  rule, as in `Field`. A control's entry says why it drops one, as
  `ItemGroup`'s does.
- A control uses no module-level singleton, such as a shared toast manager:
  the caller creates its own and passes it in, as
  `docs/conventions/shared/code-style.md` says.
- A story's name stays true of what it shows after `play` has run,
  as `docs/conventions/react/testing.md` says.
- Each control is one commit. A fix to it before it reaches `master` is
  folded into that commit; after that, the fix is a commit of its own.

## Variables that a parent sets on its children

A parent sets these variables on its direct children through child
selectors, and each control that reads them uses them in plain classes of its
own, with its own value as the fallback, so that a caller's class for the same
property replaces them through the control's own merge. `src/theme.css`
registers each with `@property`, the syntax `'*'`, no initial value and
`inherits: false`, as `docs/conventions/react/styling.md` allows, so that it
doesn't reach the elements nested in a child, such as a `Button` inside a
`ButtonGroupText`, and a `var()` that reads it falls back where none is set.

- `ButtonGroup` sets `--button-group-radius-tl`, `--button-group-radius-tr`,
  `--button-group-radius-br` and `--button-group-radius-bl` to `0px` on the
  corners that it squares, and `--button-group-border-l`, in a horizontal
  group, or `--button-group-border-t`, in a vertical one, to `0px` on each
  child after the first, which shares that border with the child before it. It
  sets them on each direct child with a `data-slot`. The controls that read
  them, through the classes in `src/ui/button-group-item-classes.ts`, are
  `Button`, with `buttonVariants` and so every control built on it, `Toggle`,
  with `toggleVariants`, `Input`, `Textarea`, `SelectTrigger`, `InputGroup`
  and `ButtonGroupText`. `NativeSelect` reads them too: its box is the group's
  child, and its `<select>` takes them from the box with `inherit`, so that a
  caller's class, which goes to the box, doesn't change them. A corner falls
  back to the control's own radius, written out as "Adapting a shadcn
  control" says, and a border to the control's 1 px. A new control that can
  sit in a group reads them through the same classes.
- `AttachmentMedia` in a vertical attachment sets `--spinner-size` to 24 px on
  a `Spinner` that is its direct child, and `Spinner` reads it as its size,
  falling back to its own 16 px.

## The display controls

These controls differ from shadcn's in these ways:

- `Separator` takes its size classes from its `orientation` prop, so that a
  width or height in `className` wins over them, where shadcn's classes match
  `data-horizontal` and `data-vertical`, which win over `className`.
- `Label` dims next to a disabled control that Base UI marks with
  `data-disabled`, such as a `Checkbox`, whose element is a `<span>`, through
  `peer-data-disabled:` classes beside shadcn's `peer-disabled:` ones, which
  match only an element that can be `:disabled`, such as an `<input>`.
- `KbdGroup` takes the props of the `<kbd>` it renders, where shadcn's types
  say `<div>`.
- `Badge` has a corner that follows the theme's radius, where shadcn's is
  `rounded-full`, and its looks are the list `BADGE_VARIANTS`, with
  `badgeVariants` for the classes, as the button's are. Its
  `data-slot` and `data-variant` are set through `useRender`'s `state`, which
  Base UI documents as becoming `data-*` attributes.
- `Spinner` is Lucide's `LoaderCircle`, the icon that shadcn's registry names
  `Loader2Icon` in its icon placeholder. Its size comes from a variable that a
  parent can set, as "Variables that a parent sets on its children" says, so
  that a caller's size wins where shadcn's `AttachmentMedia` sets the size
  with an important child selector.
- `AspectRatio` throws for a `ratio` that is not a positive, finite number, and
  keeps a caller's `style` beside the ratio's variable, which shadcn's
  replaces.
- `Card` takes no `cn-font-heading`, the shadcn CLI's style hook, on its
  title. Its sizes are the list `CARD_SIZES`. It needs the theme's `--card` and
  `--card-foreground`, which hold shadcn's neutral values, so the theme has
  them with `bg-card` and `text-card-foreground`. The rounded corners of an
  image that is its first or last child go through selectors in `:where()`,
  since the image is the caller's own element, which reads no variable, and
  the card's padding above a first image through a variable that a caller's
  padding replaces, so that a caller's class wins, where shadcn's child
  selectors and `has-` class win over it.
- `Alert` has the theme's border color on its box, and its looks are the list
  `ALERT_VARIANTS`.
- `Table`'s heads and cells are 28 px tall, where shadcn's heads are 40 px,
  and a cell has a padding of 2 px above and below, where shadcn's is 8 px.
  Its caption stands 8 px below the table, where shadcn's stands 16 px below
  it. The lines between its rows and above its footer have the theme's border
  color. Its `containerClassName` takes the classes of the box around the
  table, which scrolls it, where shadcn's box takes none from the caller.

## The simple inputs

These controls differ from shadcn's in these ways. Where Base UI's root is
not a native form element, they dim through `data-disabled:`, as "Adapting a
shadcn control" says.

- `Calendar` has a padding of 8 px, where shadcn's is 12 px, a gap of 8 px
  between its months and between a month's caption and its days, where
  shadcn's is 16 px, and a margin of 4 px above each week, where shadcn's is
  8 px. It puts explicit classes in place of shadcn's `cn-calendar-*` style
  hooks: its month and year dropdowns have the input's border and focus ring,
  and the label of each is 20 px tall, with 12 px text, where shadcn's has
  14 px text, and a padding of 6 px at its left and 4 px at its right. Its
  root, chevrons, day button and week numbers are components at the module's
  level, as "Adapting a shadcn control" says, where shadcn's are defined
  during its render, and the day button takes the calendar's `locale` from
  react-day-picker's context, where shadcn's `Calendar` passes it to the day
  button as a prop. The day button gives its `ref` to its `Button`, so that
  its effect can focus the button when the calendar moves the focus to its
  day, where shadcn's makes the ref but never gives it to the button.
- `Checkbox` dims and shows the not-allowed cursor while disabled through
  `data-disabled:` classes, in place of shadcn's `disabled:` ones, which never
  match its `<span>`.
- `Progress` has a gap of 8 px between its label, value and track, where
  shadcn's is 12 px.
- `RadioGroup` and `RadioGroupItem` are generic in the value's type, as Base
  UI's are. The items have corners that follow the theme's radius, where
  shadcn's are `rounded-full`, a focus and invalid ring like the button's
  (2 px, where shadcn's invalid ring is 3 px), and dim through
  `data-disabled:` where shadcn has `disabled:`. The group's gap is 8 px, where
  shadcn's is 12 px.
- `Slider` is generic in its value's type, a number or an array of numbers, as
  Base UI's is, and matches its orientation with Base UI's documented
  `data-orientation` attribute, where shadcn's classes use `data-horizontal`
  and `data-vertical`. Its root takes `w-full` or `h-full` by its
  `orientation` prop, so that a width or height in `className` wins over it,
  where shadcn's root has `data-horizontal:w-full` and `data-vertical:h-full`,
  which win over `className`. A vertical root also has the control's
  `min-h-40`, so that its box holds the control when `className` gives a
  smaller height. It has one thumb for a number and one for each number of an
  array, and one when it has neither a value nor a default value, where
  shadcn's has two thumbs for a number and none given. It throws for a
  `value` or `defaultValue` that gives no thumb count. Its `getThumbAriaLabel`
  is Base UI's thumb's `getAriaLabel`, given for each thumb. It dims through
  its control, which Base UI marks with `data-disabled`, and its thumbs have
  no `disabled:` classes, which a `<div>` never matches.
- `Switch` has a track and a thumb whose corners follow the theme's radius,
  where shadcn's are `rounded-full`, and its sizes as the list `SWITCH_SIZES`.
  Its root takes its height and width from its `size` prop, so that a height
  or width in `className` wins over them, where shadcn's root has
  `data-[size=…]` classes, which win over `className`.
- `Textarea` has a padding of 6 px above and below, where shadcn's is 8 px.
- `Toggle` has its looks and sizes as the lists `TOGGLE_VARIANTS` and
  `TOGGLE_SIZES`, with `toggleVariants` for the classes, as the button's are,
  and shows a pressed toggle through Base UI's documented `data-pressed`
  attribute, where shadcn's classes have `aria-pressed:` and Radix's
  `data-[state=on]`. Its small size's corner follows the theme's radius, and
  its focus and invalid rings are the button's.
- `ToggleGroup` and `ToggleGroupItem` are generic in the values' type, as Base
  UI's are. The group passes its `orientation` on to Base UI's group, which
  shadcn's does not, so that a vertical group is vertical for the arrow keys
  too. Its classes for the direction, the small corner, and the items' joined
  corners, borders and padding at `spacing` 0 are chosen in code from the
  `orientation`, `size` and `spacing` props, and for the items from the group's
  context and the item's look, where shadcn's are `data-horizontal`,
  `data-vertical`, `data-[size=sm]:` and `group-data-[…]` variants, which
  win over `className`.
  The rounded outer corners of a joined group's end items, and the border at
  the start of its first outlined item, go through variables that `first:`
  and `last:` set and plain classes use, so that a caller's class replaces
  them, where shadcn's `first:` and `last:` classes win over it.
  Its `spacing` is checked. An item takes the group's look and size, or its
  own where the group gives none, as shadcn's does, and outside a group its
  own, which shadcn's ignores there, since the default of its group's context
  gives `'default'`.

## The form layout

These controls differ from shadcn's in these ways:

- `InputGroup` and its parts are public, and `Command` and `Combobox` use them
  through Base UI's `render` prop. The box shows its focus ring while an
  `input` or a `textarea` in it has the focus, and its invalid look while one
  is invalid, whatever its `data-slot`, where shadcn's focus selector matches
  only `data-slot=input-group-control`, which misses the command's input, and
  its invalid selector matches any element with a `data-slot`, which the
  library narrows to `input` and `textarea`. The box has shadcn's
  `role='group'`, with a comment that turns off Oxlint's rule that prefers a
  tag to that role: an `aria-label` names a `<div>` only with a role, and a
  `<fieldset>` would bring a form's semantics and its default styles. The box
  renders `data-disabled` only while it is disabled: Base UI's empty
  attribute, `true` or `'true'`, and none for `false` or `'false'`, which
  React would render as `"false"`; it only dims the box's parts and disables
  none of them. In a disabled box, a disabled button dims itself, and an addon
  dims as a whole when it holds no button, and otherwise each of its elements
  that neither is nor holds a button, so each dims once, where shadcn's addon
  dims as a whole, buttons too, and only for `data-disabled=true`. Text beside
  a button goes in an `InputGroupText`, since a text node can't be dimmed on
  its own. Beside an addon above or below it, the input has a
  padding of 8 px on its other side, as the addon has, where shadcn's is
  12 px; its other spacing is shadcn's, whose paddings are 8 px already. An
  addon runs a caller's `onClick` before it focuses the input, which a
  caller's `preventDefault` stops, where shadcn's `onClick` is replaced by the
  caller's. The addon has no `role='group'`, which shadcn's sets: it has no
  name, and the box is the field's group. The
  places of an addon and the sizes of a button are the lists
  `INPUT_GROUP_ADDON_ALIGNS` and `INPUT_GROUP_BUTTON_SIZES`. Its kbd's corner and a
  small button's follow the theme's radius, where shadcn's are
  `calc(var(--radius-sm)-2px)`. `InputGroupButton` has no `type` of its own:
  Base UI's button is a plain button unless its `type` says so.
- `Field` has shadcn's `role='group'`, with a comment that turns off Oxlint's
  rule that prefers a tag to that role, as the input group's box has it. The
  gaps between fields are smaller than shadcn's: 12 px in a `FieldSet` and a
  `FieldGroup`, and 8 px for a checkbox or radio group, where shadcn's are
  16 px and 12 px. Its orientations and the looks of a `FieldLegend` are the
  lists `FIELD_ORIENTATIONS` and `FIELD_LEGEND_VARIANTS`. A `FieldLabel` that wraps a
  field has the theme's border color. A `FieldDescription` balances its text in
  a horizontal field through the field's own `data-orientation`, where shadcn's
  class uses its `data-horizontal` variant, which matches a descendant. A
  `FieldLegend` takes its size class from its `variant` prop, so that a
  caller's size wins. A `FieldError` throws for
  `errors` that are not an array of objects and `undefined`s with a string
  `message`, shows a message once however many errors have it, and shows
  nothing for errors that have none, where shadcn's shows a list for several
  errors even when only one has a message. A `FieldSeparator` is built on the
  library's `Separator`. `form` has no component in shadcn's Base UI variant,
  so the library has none.
- `ButtonGroup` always sets its `data-orientation`, `'horizontal'` when left
  out, where shadcn's sets it only when given. It has shadcn's
  `role='group'`, with a comment that turns off Oxlint's rule that prefers a
  tag to that role, as the input group's box has it. Its directions are
  the list `BUTTON_GROUP_ORIENTATIONS`. Its children take their squared
  corners and shared borders from the variables that "Variables that a parent
  sets on its children" describes, so that a caller's class on a child wins,
  where shadcn's child selectors set them and win over it. A child's focus
  ring is raised above its neighbors, and an `<input>` fills the room left,
  through selectors in `:where()`, and a group in a group gets its gap of 8 px
  through a variable that a caller's gap replaces, where shadcn's `has-` class
  wins over it. shadcn's class that rounds a `SelectTrigger` before Base UI's
  hidden `<select>` and its width class for a `SelectTrigger` are left out:
  the end corners follow the last child with a `data-slot`, and the trigger
  is as wide as its content on its own. `ButtonGroupText` has the theme's
  border color, and the button's padding of 8 px at its sides, where shadcn's
  is 10 px. `ButtonGroupSeparator` takes its margin and size classes from
  its `orientation` prop, so that a width or height in `className` wins over
  them, where shadcn's classes match `data-horizontal` and `data-vertical`.
- `Item`'s looks, sizes and media looks are the lists `ITEM_VARIANTS`,
  `ITEM_SIZES` and `ITEM_MEDIA_VARIANTS`. Its focus ring is the button's, 2 px
  where shadcn's is 3 px. Its padding and gaps are smaller than shadcn's: an
  item's padding is 6 px above and below and 8 px at its sides, and 4 px and
  6 px for the `'xs'` size, where shadcn's are 10 px and 12 px, and 8 px and
  10 px, with a gap of 8 px between its parts, where shadcn's is 10 px. A
  group's gap is 8 px, 6 px for `'sm'` items and 4 px for `'xs'` ones, where
  shadcn's are 16 px, 10 px and 8 px, and an `ItemSeparator`'s margin is
  4 px, where shadcn's is 8 px. The image of an `ItemMedia` and the gap of an
  `ItemContent` take the item's size from a context, so that a caller's size
  or gap wins, where shadcn's classes match the item's `data-size`, which wins
  over a caller's class. An `ItemGroup`'s gap follows the `data-size` of its
  items only, through a variable that a caller's gap class replaces, where
  shadcn's matches the `data-size` of anything in the group, such as an
  avatar's, and wins over a caller's class.
  `ItemGroup` has no `role='list'`, which shadcn's sets: a list holds list
  items, and the group's items are not. An `Item` joins its own classes and a
  caller's with `cn`, where shadcn's passes the caller's to its variants
  function. Its `ItemSeparator` is built on the library's `Separator`.
- `Empty` has the theme's border color with its dashed style, so that a
  `border` class gives it a visible border. Its padding and its gap are 12 px,
  as a dialog's, where shadcn's are 24 px and 16 px. `EmptyTitle` takes no
  `cn-font-heading`, the shadcn CLI's style hook. `EmptyDescription` renders
  the `<p>` that its types say, where shadcn's renders a `<div>`. The looks of
  `EmptyMedia` are the list `EMPTY_MEDIA_VARIANTS`.
- `Avatar` and its parts have corners that follow the theme's radius, where
  shadcn's are `rounded-full`: the avatar, its image, its fallback, the ring
  over its edge, its badge and a group's count. Its sizes are the list
  `AVATAR_SIZES`. It takes its size classes from its `size` prop, and its
  badge and the text of its fallback take its size from a context, so that a
  caller's size wins, where shadcn's classes match `data-size`, which wins
  over a caller's class. An `AvatarGroupCount` takes the size of the group's
  avatars through variables that the `AvatarGroup` sets from the `data-size`
  of its avatars, and that a caller's size class replaces, where shadcn's
  count matches the `data-size` of anything in the group and wins over a
  caller's class. Its spacing is shadcn's, which has no padding or gap to
  make smaller.

## The overlays

These controls differ from shadcn's in these ways:

- `DialogContent` has a padding and a gap of 12 px, where shadcn's are 16 px,
  and its close button stands 6 px from the corner, where shadcn's stands
  8 px from it. Its title takes no `cn-font-heading`, the shadcn CLI's style
  hook.
- `AlertDialog`'s sizes are the list `ALERT_DIALOG_SIZES`. Its content takes
  its width classes from its `size` prop, and its header, footer, media and
  title take its size from a context, so that a caller's class wins over
  those of the size, where shadcn's match the content's `data-size`, which
  wins over a caller's class. The classes that lay out the header and the
  title beside a media still match whether the header has one, as shadcn's
  do, so they win over a caller's grid classes. Its padding is 12 px, as the
  dialog's, where shadcn's is 16 px, and the gap beside its media 12 px,
  where shadcn's is 16 px. Beside its media, its header's first column is as
  wide as the media, so that the title stands next to it, where shadcn's grid
  shares the free width between the media's column and the title's. Its title
  takes no `cn-font-heading`, the shadcn CLI's style hook.
  `AlertDialogCancel` gives a caller's `className` to its `Button`, where
  shadcn's gives it to Base UI's close, whose classes Base UI's docs don't
  say how it merges with those of the element in its `render` prop.
- `Sheet`'s sides are the list `SHEET_SIDES`. Its content takes its place,
  size, border and slide classes from its `side` prop, so that a caller's
  width or height wins, where shadcn's classes match `data-side`, which wins
  over a caller's class. Its border has the theme's color. Its header and
  footer have a padding of 12 px, where shadcn's is 24 px, the header's gap is
  4 px, where shadcn's is 6 px, and its close button stands 6 px from the
  corner, as the dialog's, where shadcn's stands 16 px from it. Its title
  takes no `cn-font-heading`. Its portal and backdrop are inside
  `SheetContent` and not exported, as shadcn's are not.
- `Drawer` keeps shadcn's classes, which rest on the CSS variables and data
  attributes that Base UI documents for its drawer, as Base UI's own examples
  use them, such as `--drawer-swipe-progress` on the popup for a stack of
  drawers. Its size goes through CSS variables, so a caller's width, height or
  max-height class replaces it. Its header and footer have a padding of 12 px,
  where shadcn's is 16 px, and its swipe handle has corners that follow the
  theme's radius, where shadcn's is `rounded-full`. Its header centers its
  text in a drawer at the bottom or the top through the drawer's context, so
  that a caller's alignment wins, where shadcn's class matches the popup's
  `data-swipe-axis`, which wins over a caller's class and over shadcn's own
  `md:text-left`, which the library leaves out. Its title takes no
  `cn-font-heading`.
- `PopoverContent` has a padding of 8 px and a gap of 8 px, where shadcn's are
  10 px and 16 px. It takes the `anchor` of Base UI's positioner, which
  shadcn's leaves out, so that the popup can stand by an element other than
  its trigger.
- `HoverCardContent` has a padding of 8 px, as the popover's, where shadcn's
  is 10 px.
- `TooltipContent` has a padding of 4 px above and below and 8 px at its
  sides, where shadcn's are 6 px and 12 px. Its arrow's corner follows the
  theme's radius, where shadcn's is `rounded-[2px]`.
- `Collapsible` and its parts are shadcn's, which add no classes of their own,
  so they take Base UI's props as they are, without `StyledProps`: their
  `className` may also be a function of the part's state.
- `Accordion` is generic in the items' values, as Base UI's is. Its box and
  the line between its items have the theme's border color. A trigger has a
  gap of 8 px beside its text, where shadcn's is 24 px, and the button's focus
  ring, which shadcn's lacks, drawn inside its border, since the accordion's
  box clips what stands outside it. It dims through `data-disabled:`, where
  shadcn's matches `aria-disabled`, and swaps its chevrons through
  `data-panel-open`, where shadcn's matches `aria-expanded`, the attributes
  that Base UI documents. The content has a padding of 8 px below it and
  between its paragraphs, where shadcn's is 16 px. It opens and closes by
  animating its height to and from `--accordion-panel-height`, as Base UI
  documents, where shadcn's uses `tw-animate-css`'s accordion animations,
  which read the height from other libraries' variables, and puts Base UI's
  height classes on the box inside the panel, which lacks the data attributes
  that they match.
- The toast is shadcn's Base UI toast, not Sonner. Its classes rest on the CSS
  variables and data attributes that Base UI documents for its toast. It has
  a border in the theme's color, the button's focus ring, 2 px where shadcn's
  is 3 px, a padding of 12 px and a gap of 8 px in its content, where
  shadcn's are 16 px and 12 px, and a gap of 8 px between spread-out toasts,
  where shadcn's is 12 px. `ToastAction` and `ToastClose` take the `variant`
  and `size` of their `Button` and give a caller's `className` to it, as
  `AlertDialogCancel` does, where shadcn's take a `render` prop and give the
  `className` to Base UI's part. The `Toaster`'s list renders a toast's
  title, description and action only when the toast has them, rather than
  rest on Base UI's parts rendering nothing for a toast without them, which
  its docs don't say. The library leaves out shadcn's `toast`, a manager that
  the module creates at import, which its `Toaster` uses unless given
  another: an app creates its own with `createToastManager`, near its entry
  point, and gives it to the `Toaster`, or uses `useToastManager` inside it.
  `createToastManager` and `useToastManager` are Base UI's, in a file of
  their own, and generic in the toasts' `data`, whose type is `object` when
  left out, where Base UI's is `any`.

## The select and the menus

These controls differ from shadcn's in these ways. Base UI marks a
highlighted item with `data-highlighted`, and a disabled trigger with
`data-disabled`, so their classes match those, where shadcn's match `:focus`
and `:disabled`.

- `Select` is generic in its value's type and in `multiple`, as Base UI's is.
  Its trigger's sizes are the list `SELECT_SIZES`, and the trigger takes its
  height class from its `size` prop, so that a caller's height wins, where
  shadcn's classes match `data-size`, which wins over a caller's class. The
  trigger's padding is 2 px above and below, as the input's, where shadcn's
  is 6 px, more than its height holds. Its list scrolls inside the popup, as
  Base UI's examples have it, so that the scroll arrows, which scroll the
  list, work, where shadcn's popup scrolls itself. The popup doesn't animate
  while it overlaps the trigger, which Base UI marks with `data-side='none'`,
  where shadcn's matches an attribute of its own set from
  `alignItemWithTrigger`, which stays set when Base UI falls back to standing
  below the trigger. An item has a padding of 28 px at its end, where
  shadcn's is 8 px, so that its check mark doesn't cover a long text. The
  label of a group is `SelectGroupLabel`, as the combobox's is, where shadcn
  names it `SelectLabel`, because Base UI's `Select.Label` is another part,
  the label of the trigger.
- `DropdownMenu` and `DropdownMenuTrigger` are generic in the payload that a
  trigger gives the menu, as Base UI's are. Its classes are in
  `src/ui/menu-classes.ts`, and the looks of an item are the list
  `MENU_ITEM_VARIANTS`. An item takes its colors from its `variant` prop, and
  an item, a label or a submenu trigger its inset padding from its `inset`
  prop, so that a caller's classes win, where shadcn's match `data-variant`
  and `data-inset`, which win over a caller's class, and `data-inset` also
  matches `inset={false}`, which React renders as `"false"`; `data-inset` is
  there only with `inset`. A submenu trigger shows its open submenu through
  Base UI's `data-popup-open` alone, where shadcn's also matches a `data-open`
  that Base UI doesn't document on it, and dims while disabled, which shadcn's
  doesn't. A `DropdownMenuSubContent` is as wide as its items, at least 128
  px, as shadcn's is, through `w-auto` alone, where shadcn's repeats the
  content's classes.
- `ContextMenu` renders Base UI's context menu parts, since Base UI's context
  menu has the menu's parts under names of its own. They take the dropdown
  menu's classes, from `src/ui/menu-classes.ts`, which shadcn's two menus
  each repeat, and its items' looks are `MENU_ITEM_VARIANTS` too. Its parts
  differ from shadcn's as the dropdown menu's do. Its `ContextMenuSubContent`
  stands with its first item beside its trigger, as the dropdown menu's
  submenu does, where shadcn's takes the offset of the context menu's popup,
  which stands 4 px below the pointer.
- `Menubar`'s menus are built on the dropdown menu's parts, as shadcn's are,
  so their items' looks are `MENU_ITEM_VARIANTS` too, and its parts that only
  pass them on add none of their classes again, which shadcn's repeat.
  `MenubarMenu` and `MenubarTrigger` are generic in the payload, as the
  dropdown menu's are. The bar has the theme's border color and a padding of
  2 px, where shadcn's is 4 px, and a trigger is 24 px tall, so that the bar
  is 30 px tall, where shadcn's is 36 px; a menu stands 3 px below the bar, as
  shadcn's does. A trigger's corner follows the theme's radius, where
  shadcn's is `calc(var(--radius-md)-2px)`. A trigger shows its open menu
  through Base UI's `data-popup-open`, where shadcn's matches
  `aria-expanded`, has the muted background while it has the keyboard's
  focus, which shadcn's lacks, and dims while disabled. A `MenubarContent` is
  as wide as its items, at least 128 px, where shadcn's, the dropdown menu's
  content, is as wide as its trigger, so that its items wrap.
  `MenubarCheckboxItem` and `MenubarRadioItem` have their check mark at their
  start, as shadcn's do, 16 px for both, show other icons at 14 px, as
  shadcn's radio item does, where shadcn's checkbox item leaves them at
  Lucide's 24 px, and take no `inset`, which in shadcn's changes nothing.
- `NavigationMenu` is generic in its items' values, as Base UI's is. Its
  trigger is 28 px tall, as a button is, with a padding of 4 px above and
  below and 8 px at its sides, where shadcn's are 36 px, 6 px and 10 px;
  `navigationMenuTriggerStyle()` returns
  its classes and takes no arguments, where shadcn's, made with `cva`, also
  takes a `className`. A trigger shows its open content through
  `data-popup-open` and dims through `data-disabled`, where shadcn's also
  matches `data-open` and `:disabled`, and a link is the current page through
  Base UI's `data-active`, where shadcn's matches Radix's
  `data-active='true'`. The content slides in from the side of the trigger it
  comes from through Base UI's `data-activation-direction`, whose variants
  shadcn's writes in a form that Tailwind doesn't read, and leaves out
  shadcn's classes for Radix's `data-motion` and for a `data-viewport` that
  Base UI never sets. The popup's positioner holds a strip across the 8 px gap
  above it, as Base UI's examples have it, so that the pointer stays over the
  menu on its way from a trigger to the popup, where shadcn's gives the strip
  offsets but no height or absolute position, so it has none. The positioner
  is internal, since `NavigationMenu` renders it, where shadcn exports it too.
  shadcn's `NavigationMenuIndicator` is left out: its Base UI variant renders
  the trigger's icon part with Radix's indicator classes, which Base UI's
  attributes never match.

## Navigation and scrolling

These controls differ from shadcn's in these ways:

- `Tabs` passes its `orientation` on to Base UI's root, which shadcn's does
  not, so that vertical tabs are vertical for the arrow keys too, and
  `aria-orientation`. Its list is 28 px tall with a padding of 2 px, where
  shadcn's are 32 px and 3 px; a
  vertical list's triggers have a padding of 4 px above and below, where
  shadcn's is 5 px. The list's looks and the directions are the lists
  `TABS_LIST_VARIANTS` and `TABS_ORIENTATIONS`, with `tabsListVariants` for the
  list's classes, as the button's are. The classes that depend on the tabs'
  direction, or on the list's look, are chosen in code from the `orientation`
  and `variant` props, through contexts, so that a caller's classes win, where
  shadcn's match the data attributes of the tabs and of the list, which win
  over a caller's class. The line below the active tab of the line look stands
  at the edge of the list, 3 px below the trigger, and at its side, 3 px
  beside it, in vertical tabs, since the list's padding is smaller. A trigger
  has the button's focus ring, 2 px where shadcn's is 3 px, without shadcn's
  outline, and matches Base UI's `data-active` and `data-disabled`, where
  shadcn's also has `disabled:` and `aria-disabled:` classes. Its corners follow
  the theme's radius, as the list's do.
- `Breadcrumb`'s list has a gap of 4 px between its items, where shadcn's is
  6 px. Its separator's icon is Lucide's `ChevronRight` and its ellipsis's is
  Lucide's `Ellipsis`, the icons that shadcn's registry names
  `ChevronRightIcon` and `MoreHorizontalIcon` in its icon placeholders, without
  the `cn-rtl-flip` class, a style hook that only the shadcn CLI fills in.
  `BreadcrumbPage` has shadcn's `role='link'`, with a comment that turns off
  Oxlint's rule that prefers a tag to that role: it is a disabled link that is
  the current page, which no tag gives. `BreadcrumbSeparator` and
  `BreadcrumbEllipsis` have shadcn's `role='presentation'`, which only mark. Its link's `data-slot` is set through `useRender`'s `state`, as the
  badge's is.
- `PaginationLink` is an `<a>` with the classes of `buttonVariants`, `'outline'`
  while it is the current page and `'ghost'` otherwise, as `Button`'s docs say
  a link that looks like a button is, where shadcn's renders the library's
  `Button` as an `<a>`, which Base UI's button gives the role `button`. It is
  built on Base UI's `useRender`, as `BreadcrumbLink` is, so that its `render`
  prop renders it as another element, such as a router's link, or a `<button>`
  for a pager without an `href`, which the keyboard reaches; shadcn's has no
  `render` prop. `PaginationPrevious` and `PaginationNext` take it too. It
  throws for a `size` that is not one of `BUTTON_SIZES`, as `buttonVariants`
  does. Its `data-slot` and its `data-active`, there only while it is active,
  are set through `useRender`'s `state`, as the badge's are.
  `PaginationPrevious` and `PaginationNext` take the button's own padding
  beside their arrow, 6 px, where shadcn's forces 8 px with an important
  class. `Pagination` has no `role='navigation'`, which shadcn's sets on a
  `<nav>` that has it already. The icons are Lucide's `ChevronLeft`,
  `ChevronRight` and `Ellipsis`, as the breadcrumb's.
- `ScrollArea` has scrollbars 8 px wide, where shadcn's are 10 px, a thumb
  whose corner follows the theme's radius, where shadcn's is `rounded-full`,
  and the button's focus ring on its viewport, 2 px where shadcn's is 3 px. A
  scrollbar takes its size classes from its orientation, in code, where
  shadcn's match `data-horizontal` and `data-vertical`. `ScrollArea` renders a
  vertical and a horizontal scrollbar, which Base UI keeps in the page only
  while the viewport overflows in their direction, as its `keepMounted` prop
  documents, and its children in Base UI's content part, as Base UI's
  examples have it. shadcn's renders the vertical scrollbar, and a horizontal
  one is a `ScrollBar` among the children. So content that overflows sideways
  gets a bar without the caller adding one, and shadcn's `ScrollBar` is
  internal: a caller cannot style a scrollbar or keep it in the page.

## The sidebar and direction

These controls differ from shadcn's in these ways:

- `Sidebar` and its parts are built on the library's `Sheet`, `Button`,
  `Input`, `Separator`, `Skeleton` and `Tooltip`, and its trigger's icon is
  Lucide's `PanelLeft`, without the `cn-rtl-flip` style hook. Its rows are
  denser than shadcn's: a menu button is 28 px tall, 24 px when small and
  44 px when large, where shadcn's are 32 px, 28 px and 48 px, a group label
  and a skeleton 28 px, a submenu button 24 px and the input 28 px, where
  shadcn's are 4 px taller, and the sidebar narrowed to its icons is 44 px
  wide, where shadcn's is 48 px. The corners follow the theme's radius, where
  shadcn's add or take 2 px. The panel's border has the sidebar's border
  color, where shadcn's has the base style's. The theme has the variables
  that the parts use, `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`,
  `--sidebar-accent-foreground`, `--sidebar-border` and `--sidebar-ring`, with
  shadcn's neutral values, and leaves out `--sidebar-primary` and
  `--sidebar-primary-foreground`, which none of them uses.
- The sidebar reads no global at the module's level. `useIsMobile`, in
  `src/ui/use-mobile.ts`, subscribes to the media query `(width < 48rem)`,
  the opposite of Tailwind's `md` variant, with React's
  `useSyncExternalStore`, where shadcn's sets a state from an effect, so that
  it is `false` on the first render, and compares with 767 px.
  `SidebarProvider` listens for Ctrl+B on the window in an effect, as
  shadcn's does. Both depart from the shared rule that a unit reaches for no
  global: nothing but the window tells the screen's width or receives a
  page-wide shortcut, and both subscribe only while a component is mounted.
  `SidebarProvider` keeps whether the sidebar is open in its state or in the
  caller's `open`, and calls `onOpenChange` in both cases, where shadcn's also
  writes a cookie and, given `onOpenChange` without `open`, never changes its
  own state. An app that keeps the state saves it in `onOpenChange` and
  passes it back in `defaultOpen`. `useSidebar` is in
  `src/ui/sidebar-context.ts`, since a component file exports only
  components, and its `setOpen` takes a boolean, as its types say, where
  shadcn's also takes a function.
- The classes that depend on the sidebar's side, look and collapsed state are
  chosen in code, from the `Sidebar`'s props, and in its parts from a context
  that the `Sidebar` gives them, so that a caller's class wins, where
  shadcn's match the sidebar's data attributes and win over a caller's class.
  The sidebar still sets those attributes on its outer element, a Tailwind
  `group`, for an app's own classes. `SidebarInset` keeps shadcn's classes
  that match the sidebar's `data-variant` and `data-state`, since it stands
  beside the sidebar, outside its context. The provider's box takes the
  sidebar's color beside an inset sidebar through the sidebar's own
  `data-variant`, where shadcn's matches a `data-variant` of anything in it.
  A `SidebarMenuAction` and a `SidebarMenuBadge` stand in the middle of the
  menu button before them through a variable, set from the button's
  `data-size`, that a caller's `top` class replaces, where shadcn's `top`
  classes match the `data-size` and win over a caller's, and stand 4 px above
  the middle of a large button. A `SidebarGroupAction` stands in the middle
  of its label, where shadcn's stands 4 px below it. The sizes of a
  `SidebarMenuSubButton` look the same, as shadcn's do, so its classes don't
  match its `data-size`.
- On a narrow screen, the `Sidebar`'s `className` and other props go to the
  sheet's panel, as they go to the panel on a wide screen, where shadcn's
  pass them to the sheet's root, which renders no element, and its sheet has
  no close button through `showCloseButton={false}`, where shadcn's hides it
  with a class. A `SidebarMenuButton`'s tooltip is off through Base UI's
  `disabled` while the sidebar shows more than its icons, where shadcn's sets
  `hidden` on the tooltip's content, which still opens.
- `SidebarMenuButton`, `SidebarMenuAction`, `SidebarGroupAction` and
  `SidebarRail` are plain buttons, with `type='button'`, when they render
  their own `<button>`, where shadcn's would submit a form. A menu button and
  a submenu button dim through `data-disabled:` too, which Base UI's parts
  that their `render` prop gives them set, and a menu button leaves out
  shadcn's `data-open:hover:` classes, which repeat its `hover:` ones. A
  `SidebarMenuAction` with `showOnHover` shows while the menu it opens is
  open through Base UI's `data-popup-open` and `data-panel-open`, where
  shadcn's matches `aria-expanded`. `SidebarRail` runs a caller's `onClick`
  before it toggles the sidebar, as `SidebarTrigger` does, where shadcn's
  rail runs the caller's in place of its own.
- `SidebarContent` hides its scrollbar with explicit classes, where shadcn's
  uses the `no-scrollbar` utility of `shadcn/tailwind.css`.
  `SidebarMenuSkeleton` takes the width of its text in `textWidth`, and fills
  its row without it, where shadcn's picks a random width.
- `DirectionProvider` and `useDirection` are Base UI's, each in a function of
  the library's, where shadcn's re-exports them as they are. `useDirection` is
  in `src/ui/use-direction.ts`, since a component file exports only
  components.

## The command

shadcn's command is built on cmdk. The library's `Command` is built on Base
UI's autocomplete in its inline mode, which Base UI documents for command
menus, and its parts follow Base UI's API rather than cmdk's. The parts differ
from shadcn's in these ways:

- `Command` takes the items as data, in `items`, a flat list or groups, and
  `CommandList` renders those that match through its child, a function. A
  group is a `CommandGroup` with the group's `items`, a `CommandGroupLabel`
  where cmdk has a `heading`, and a `CommandCollection` that renders the
  group's items. `CommandEmpty` stands beside `CommandList`, not in it.
- `Command` finds the items that match itself, in `src/ui/command-filter.ts`,
  with its `filter` or the `contains` of Base UI's `Autocomplete.useFilter()`,
  and gives the list to the autocomplete as its `filteredItems`, which Base
  UI documents for filtering outside it. A group shows only while some of its
  items match, and with only those. So the groups shown, and the lines that a
  caller draws between them by their index, follow a list that the library
  makes, rather than how Base UI filters groups, which its docs don't say.
  Its `filter` takes no `null`, and its `value` and `defaultValue` are
  strings.
- `Command` takes the props of Base UI's autocomplete root, except those that
  make it a command, which it sets. It does not pass on a prop that Base UI's
  docs describe only for the autocomplete's own filtering, which the command
  replaces. It takes such a prop in a form of its own when its matching uses
  it, as it does `locale`, and leaves it out otherwise, as it does `limit`,
  which Base UI's docs don't say applies to filtered items given from outside.
- A `CommandItem` runs its `onClick`, on a click or on Enter while it is
  highlighted, where cmdk's item has `onSelect`. The highlighted item has
  `data-highlighted`, and the input points to it with
  `aria-activedescendant`, where cmdk writes `data-selected` and
  `aria-selected`.
- A pick leaves the typed text as it is. `Command` keeps the typed text, and
  cancels the autocomplete's change of its value whose reason is
  `'item-press'`, because Base UI's docs don't say whether its inline mode
  writes a picked item into the input.
- `CommandEmpty` stays in the page, empty while items match, as Base UI asks
  so that assistive technology reads out its text when it shows, so it has no
  padding while it is empty. While it shows its text, its padding is 12 px
  above and below, where shadcn's is 24 px.
- The input's box is 28 px tall, as the input group's, where shadcn's is
  32 px. An item and a group's label have a padding of 4 px above and below
  and 8 px at their sides, where shadcn's are 6 px and 10 px.

## The combobox

shadcn's combobox is built on Base UI's combobox, and so is the library's
`Combobox`, which passes the props of Base UI's root on, and gives it a
`filter` when the caller gives none: the `contains` of Base UI's
`Combobox.useFilter()` with the picked value, which Base UI documents as
keeping every item visible while the typed text still matches the picked item.
So the popup shows every item while the typed text is still the picked item's
label, such as when it opens on a picked item. Base UI's own filtering also
does so when the popup opens, without saying so in its docs, but not once the
user has typed. For a combobox that keeps its value itself, `Combobox` notes
the value from `onValueChange`, unless the caller cancels the change, since
the filter needs it.

The parts differ from shadcn's in these ways:

- The label of a group is `ComboboxGroupLabel`, as the command's is, where
  shadcn names it `ComboboxLabel`, because Base UI's `Combobox.Label` is
  another part, the label of a trigger. `ComboboxGroupLabel` has a padding of
  4 px above and below, where shadcn's is 6 px.
- `ComboboxInput`'s box is Base UI's input group, rendered as the library's
  input group, with its input and buttons, which are the library's `Input`
  and `Button`, where shadcn's are its registry's. Those buttons have names for
  assistive technology, as Base UI's examples give them: `Open popup` and
  `Clear selection`. A chip's remove button has the name of the chip's
  `removeLabel`, such as `Remove Astro` as Base UI's examples name it, and
  `Remove` when it is left out.
- Each button at the end of `ComboboxInput` is there by its own prop,
  `showTrigger` or `showClear`. The clear button is Base UI's, which leaves
  the page while Base UI doesn't show it. shadcn's hides the trigger while the
  clear button is in the page, which depends on when Base UI shows the clear
  button, and Base UI's docs don't say.
- `ComboboxInput` and `ComboboxChipsInput` take no `disabled`. The
  `Combobox`'s `disabled`, which Base UI documents for the whole combobox,
  disables the field, with its box and its buttons, so that no press opens
  the popup.
- `ComboboxEmpty` stays in the page, empty while items match, as Base UI asks
  so that assistive technology reads out its text when it shows, so it has no
  padding while it is empty. shadcn's hides it while the popup has items.
- `ComboboxContent` stands against the box of the field, which
  `ComboboxInput` or `ComboboxChips` hands it through a context of
  `Combobox`, as the `anchor` that Base UI documents for its positioner, where
  shadcn's caller passes an anchor for chips. So callers pass none, and
  nothing rests on Base UI picking the input group, which its docs don't
  describe. `ComboboxChips` also gives its box to its caller's `ref`, through
  an internal helper that merges refs. An `anchor` that the caller gives wins
  over the field. A field in the popup hands none, so that the popup stands
  against the trigger, the default that Base UI documents. The popup is as
  wide as its anchor, where shadcn's is 28 px wider than its anchor, which in
  shadcn's is the input alone, since shadcn's box is not Base UI's input
  group.
- A highlighted item has the theme's accent colors, as shadcn's has, so the
  theme has `--accent` and `--accent-foreground`.
- shadcn's `useComboboxAnchor` is left out, since the box of a
  `ComboboxChips` reaches the popup through the combobox's context.
- `ComboboxChipList` is the library's own: it renders the chips of the picked
  values in a `ComboboxChips`, through Base UI's `Combobox.Value`, and keys
  each chip: a primitive by its type and text, and an object by the
  combobox's `itemToStringValue` when it has one, which `Combobox` hands it
  through a context, and otherwise by its identity, which Base UI's default
  `isItemEqualToValue` compares by. With `limit`, while the field doesn't
  have the focus, it shows that many and a chip of the others in the chips'
  look. That chip is not a Base UI chip, which the arrow keys would reach and
  Backspace would remove as if it were a picked value. Its count is hidden
  from assistive technology, which reads `moreLabel` in its place, since ARIA
  gives no name to a plain element.
- `Combobox` knows whether the focus is in its field, the box of
  `ComboboxChips`, or in its popup, from the focus events of both, which
  React's bubble, and `relatedTarget`, as React documents for focus that
  enters and leaves a parent. The popup is in a portal, outside the box, so
  `ComboboxContent` reports its focus events and its element. When a focused element
  leaves the page, the HTML spec moves the focus to the body without a blur
  event. React calls a callback ref with `null` before it updates the DOM, and
  with the new element after, as it documents, so a microtask after the commit
  checks where the focus is, which also lets a changed ref put the popup back
  first. A focused element that leaves the open popup, such as a button that
  adds the typed item, is caught by a `MutationObserver` on the popup. A press
  in the box that would move the focus out of the box focuses
  `ComboboxChipsInput`, which gives the box its element through a context.
  Base UI's chips do the same, but its docs don't say so.

## The chat pieces

These controls differ from shadcn's in these ways:

- `Message`'s sides are the list `MESSAGE_ALIGNS`. Its direction, where its
  content puts its children and where its footer puts its text come from the
  `align` prop, through a context in the parts, so that a caller's class wins,
  where shadcn's match `data-align`, which wins over a caller's class. At the
  end side the content stands its children at the end through its own
  `items-end`, which a child's `self-` class overrides, where shadcn's
  `*:data-slot:self-end` wins over a child's class, and which also stands a
  child without a `data-slot` at the end. The gap in its content is 6 px, where
  shadcn's is 8 px, the header and the footer have a padding of 8 px at their
  sides, where shadcn's is 10 px, and the avatar's corners follow the theme's
  radius, where shadcn's is `rounded-full`. The avatar moves up while the
  message has a footer, and the header and the footer lose their padding beside
  a ghost bubble, through variables that the `has-` variants set and plain
  classes read, as `ItemGroup` does, so that a caller's class wins, where
  shadcn's `has-` classes win over it. They lose it beside a ghost `Bubble`
  only, where shadcn's lose it beside any element with `data-variant="ghost"`,
  such as a ghost button.
- `Bubble`'s looks, sides and the places of its reactions are the lists
  `BUBBLE_VARIANTS`, `BUBBLE_ALIGNS`, `BUBBLE_REACTIONS_SIDES` and
  `BUBBLE_REACTIONS_ALIGNS`. The colors of a look, and the side, are chosen in
  code and put on the `BubbleContent` through a context, so that a caller's
  class on the content wins, where shadcn's are child selectors on the bubble
  (`*:data-[slot=bubble-content]:bg-primary`), which win over a caller's class.
  A bubble in a `Message` at the end side stands at the end whatever its own
  `align`, which shadcn's does through a class that matches the message's
  `data-align`, and its `data-align` holds the side it stands on, where
  shadcn's holds the prop. Its content has a padding of 8 px at its sides and
  4 px above and below, where shadcn's are 10 px and 6 px. Its corners, and those of the
  reactions, follow the theme's radius, where the reactions' are
  `rounded-full` in shadcn's. The reactions lose their padding while they hold
  a button through variables, as the message's header does, so that a
  caller's padding wins. A link's or a button's hover looks are
  `[&:where(button:hover,a:hover)]:` classes on the content, which has the
  default look outside a `Bubble`. Its other classes for a link or a button,
  such as `text-left`, are in `:where()` as a whole, so that a caller's class
  wins. `BubbleReactions` stands 8 px from the corner, where
  shadcn's stands 12 px. shadcn's `border-none` on the ghost look's bubble is
  left out, since a bubble has no border.
- `Attachment`'s states, sizes, orientations and the looks of its media are the
  lists `ATTACHMENT_STATES`, `ATTACHMENT_SIZES`, `ATTACHMENT_ORIENTATIONS` and
  `ATTACHMENT_MEDIA_VARIANTS`. The classes that depend on them are chosen in
  code from its props, and in its parts from a context, so that a caller's
  class wins, where shadcn's match `data-state`, `data-size` and
  `data-orientation`, which win over a caller's class. Its padding, which
  depends on whether it has a media and a content, and a vertical card's
  width, which depends on whether it has a content, are variables that the
  `has-` variants set and plain classes read, so that a caller's class wins.
  With both a media and a content, the media's padding applies, as in
  shadcn's. Its hover background while it holds a trigger and the classes of
  an image in its media are in `:where()`, as "Adapting a shadcn control"
  says. An attachment in an `AttachmentGroup` snaps to its start through a
  context, where shadcn's group sets `snap-start` and `flex-none` on its
  children; `flex-none` is left out, since an attachment does not shrink
  anyway. It is denser than
  shadcn's: the paddings above and below, and those beside a media, are 2 px
  smaller, the gap of the sm size is 8 px, where
  shadcn's is 10 px, a media is 32, 28 and 24 px, where
  shadcn's are 40, 32 and 28 px, a horizontal card is at least 128 px wide,
  where shadcn's is 160 px, a vertical one 80 px, 96 px with text, where
  shadcn's are 96 and 120 px, the gap of a group is 8 px, where shadcn's is
  12 px, and the actions of a vertical card stand 8 px from its corner, where
  shadcn's stand 12 px. Its corners follow the theme's radius, its border has
  the theme's color, and its focus ring is 2 px, where shadcn's is 1 px. A
  title that is being uploaded or processed pulses (`animate-pulse`), where
  shadcn's shimmers through the `shimmer` utility of `shadcn/tailwind.css`,
  which the library does not have. An `AttachmentGroup` has no fade at its ends
  (`scroll-fade-x`) and hides its scrollbar with explicit classes
  (`scrollbar-none`), also utilities of that stylesheet. An `AttachmentAction`
  gives a caller's `className` to its `Button` as it is, where shadcn's wraps
  it in `cn` again. The media of an `AttachmentMedia` that is an image is
  dimmed unless the attachment is idle or done, through the state of the
  context.
- `Marker`'s looks are the list `MARKER_VARIANTS`, with `markerVariants` for the
  classes, which checks its arguments, as the button's does, and takes the
  caller's `className` through `cn`, where shadcn's passes it to its `cva`. Its
  content takes the look from a context, so that a caller's class wins over
  the separator look's `flex-none` and `text-center`, where shadcn's classes
  match the marker's `data-variant`, which wins over a caller's class. A link
  in its content, and a marker that is a link, is underlined through classes
  in `:where()`, so that the link's own class wins. The border look has a
  padding of 6 px below its line, where shadcn's is 8 px.
- `Trace`'s statuses are the list `TRACE_STATUSES`. A line's classes for its
  status are chosen in code from the `status` prop, and its title pulses while
  the line is running through a context, so that a caller's class wins, where
  shadcn's match `data-status`, which wins over a caller's class. A
  trigger's color while its line has failed is a variable that a `has-`
  variant sets and a plain class reads, and the classes of a link or a button
  that holds a line are in `:where()`, so that a caller's class wins. A
  failed trigger stays in the destructive color on hover, as shadcn's does,
  through the same variable. An icon after a title moves 4 px closer to it
  through a variable too, so that a caller's margin wins. A running
  title pulses (`animate-pulse`), where shadcn's shimmers through the `shimmer`
  utility of `shadcn/tailwind.css`, which the library does not have. The gaps
  are smaller than shadcn's: 4 px between lines, where shadcn's is 6 px, 4 px
  above the content of a collapsible, where shadcn's is 6 px, and 12 px
  between its line and its text, where shadcn's is 15 px. Its content's line
  has the theme's border color. `TraceCollapsible` takes the props of the
  library's `Collapsible`, where shadcn's types force an `onOpenChange` when
  `open` is given. `TraceCollapsibleTrigger`'s chevron is Lucide's
  `ChevronRight`, the icon that shadcn's registry names `ChevronRightIcon`,
  and turns while Base UI's `data-panel-open` is on the trigger, where
  shadcn's matches `aria-expanded`. A trigger, a content and a collapsible
  take `StyledProps`, so a function in `className` is not allowed.

## The controls on other packages

These controls are built on a package beyond Base UI, as shadcn's are, and
rely only on what that package documents. They differ from shadcn's in these
ways:

- `ResizablePanelGroup` adds no classes: `react-resizable-panels` sets the
  group's display, direction and size inline, which its docs say a class can't
  override, so the caller sizes the box around the group. shadcn's group has
  `flex-col` for an `aria-orientation` that the group never renders. A
  `ResizableHandle`'s classes, and its grip's, are chosen in code from the
  group's `orientation`, through a context, so that a caller's width or height
  wins, where shadcn's match the handle's `aria-orientation`, which wins over a
  caller's class, and turn the grip with a child selector. A handle has the
  button's focus ring, 2 px where shadcn's is 1 px. `ResizablePanel` takes the
  package's props as they are, whose `className` goes to the element inside
  the panel.
- `InputOTP` composes its slots through `input-otp`'s `OTPInputContext`, as
  that package documents. It takes no `cn-input-otp`, the shadcn CLI's style
  hook. An `InputOTPSlot`'s outer corners, and the border at the start of a
  group's first slot, go through variables that `first:` and `last:` set and
  plain classes read, so that a caller's class replaces them, as
  `ToggleGroupItem`'s do, where shadcn's `first:` and `last:` classes win over
  it. A slot throws for an `index` that is not an integer below the field's
  `maxLength`, where shadcn's shows an empty box, and outside an `InputOTP`,
  which it tells from a context of the library's, where shadcn's fails with a
  `TypeError`. `InputOTPSeparator` merges a
  caller's `className` with its own, which shadcn's replaces, and its icon is
  Lucide's `Minus`. The library re-exports `input-otp`'s patterns
  `REGEXP_ONLY_DIGITS`, `REGEXP_ONLY_CHARS` and
  `REGEXP_ONLY_DIGITS_AND_CHARS`, so that an app takes them from the library
  rather than from a package it doesn't install itself.
- `Carousel`'s orientations are the list `CAROUSEL_ORIENTATIONS`, and it
  throws for another `orientation`, where shadcn's falls back to the vertical
  axis, and `useCarousel` is in `src/ui/carousel-context.ts`, since a
  component file exports only components. The gap between its slides is 8 px,
  where shadcn's is 16 px, and its buttons stand 8 px outside it, where shadcn's stand 24 px
  outside it. The buttons' corners follow the theme's radius, where shadcn's
  are `rounded-full`, and their icons are Lucide's `ChevronLeft` and
  `ChevronRight`, without the `cn-rtl-flip` style hook. A vertical carousel
  moves with the up and down arrow keys, where shadcn's takes the left and
  right ones in both orientations. The carousel runs a caller's
  `onKeyDownCapture`, and its buttons a caller's `onClick`, before their own
  action, which a caller's `preventDefault` stops, where shadcn's are replaced
  by the caller's. It stops listening to Embla's `reInit` event when it
  unmounts, as it does to `select`, where shadcn's stops only the latter. Its
  `plugins` is a readonly list, and `useCarousel` leaves out the `opts` that
  shadcn's returns.
- `ChartContainer` gives the chart's grid, axes, cursor, reference lines, bar
  backgrounds and brush the theme's colors, and a series that sets no color
  the one of the theme's `--chart-1` to `--chart-5` at the place of its
  `dataKey` among all the chart's `dataKey`s in sorted order, through
  `recharts`'
  documented theme, its `RechartsThemeProvider`, where shadcn's are child
  selectors on `recharts`' class names and default colors, such as
  `[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50`, which
  `recharts` doesn't document. shadcn's classes that hide the outlines of the
  chart's parts are left out, so the keyboard's focus on the chart shows. The
  theme has shadcn's neutral `--chart-1` to `--chart-5`, the same in the dark
  theme, as shadcn's are. The container sets a series' color from `config` as
  an inline CSS variable, where shadcn's writes a `<style>` element, so a
  `ChartConfigEntry` takes one `color`, which follows the dark theme when it
  is a theme variable, such as `var(--chart-1)`, and not shadcn's pair of
  light and dark colors, which needs that element. So the library has no
  `ChartStyle`. The container checks `config`, its colors, and that a key
  with a color can name a CSS variable, and looks up only the config's own
  keys, where shadcn's also finds a key such as `toString`. Its helpers are in
  `src/ui/chart-config.ts`. `ChartTooltipContent` and `ChartLegendContent`
  take only the props that they read, where shadcn's types add a `<div>`'s,
  which they drop. The tooltip's padding is 4 px above and below and 8 px at
  its sides, where shadcn's are 6 px and 10 px, the legend's gap is 12 px and
  its space beside the chart 8 px, where shadcn's are 16 px and 12 px, and the
  marks' corners follow the theme's radius, where shadcn's are
  `rounded-[2px]`. The tooltip's marks are colored inline, and its marks' looks
  are the list `CHART_TOOLTIP_INDICATORS`. An icon from `config` takes its
  classes through `:where()`, so that its own class wins. A `formatter` takes
  the tooltip's items as its last argument, as `recharts`' type says, where
  shadcn's passes the item's data row. The library takes `recharts` from
  3.11 (`^3.11.0`), newer than shadcn's 3.8, as its theme became public in
  3.11.
- `MessageScroller` and its parts rest on the data attributes that
  `@shadcn/react` documents for its message scroller, such as
  `data-pending-scroll`, `data-autoscrolling` and a button's `data-active`.
  Its hooks are in `src/ui/use-message-scroller.ts`, each in a function of the
  library's, and its button's directions are the list
  `MESSAGE_SCROLLER_BUTTON_DIRECTIONS`. The viewport's thin scrollbar, its
  stable gutter and the scrollbar hidden while it scrolls itself are explicit
  classes, where shadcn's are utilities of `shadcn/tailwind.css`, and it has no
  fade at its bottom (`scroll-fade-b`), a utility of that stylesheet too. The
  gap between messages is 12 px, where shadcn's is 24 px. A
  `MessageScrollerButton`'s place, and its icon, an `ArrowUp` toward the start
  and an `ArrowDown` toward the end, are chosen in code from its `direction`,
  so that a caller's class wins, where shadcn's match `data-direction`, which
  wins over a caller's class, and turn the icon with a child selector. It
  stands 8 px from the edge, where shadcn's stands 16 px from it. It is
  always the library's `Button`, which takes a caller's `className`, as
  `AlertDialogCancel` does, so it takes no `render` prop, where shadcn's gives
  the `className` to the part, whose docs don't say how it merges with the
  classes of the element in its `render` prop. It leaves out shadcn's
  `data-variant` and `data-size`, which no class reads.
- `Questionnaire` and its parts rest on the data attributes that
  `@shadcn/react` documents for its questionnaire, such as a choice's
  `data-checked` and `data-type`. It is denser than shadcn's: the gap between
  its parts is 12 px and within an item 8 px, where shadcn's are 16 px and
  12 px, and a choice is at least 32 px tall with a padding of 6 px above and
  below and 8 px at its sides, where shadcn's is 44 px with 10 px and 12 px.
  Its input, actions and buttons leave out shadcn's 44 px height on a narrow
  screen. A choice's box follows the theme's radius in both of its types,
  where shadcn's is `rounded-[4px]`, and `rounded-full` for a radio. The
  title takes no `cn-font-heading`, the shadcn CLI's style hook, and its
  margin below it without a description goes through a variable that its
  `:has()` condition sets and a plain class reads, so that a caller's margin
  wins. The input has no box around it, which shadcn's adds without classes
  that use it. The buttons leave out shadcn's `data-size` and `data-variant`,
  which no class reads, and take no `render` prop, since `@shadcn/react`'s
  docs don't say how their `className`, which carries `buttonVariants`'
  classes, merges with the classes of the element in it.
- `CodeBlock` sets its paddings and the colors of its header and title as
  variables, from its `size` and `variant`, and from whether it has a
  `CodeBlockHeader` or a `CodeBlockFooter`, through `:where()`, and its parts
  read them with plain classes. Where a `CodeBlockActions` stands, and how a
  `CodeBlockLine` lays out its number, are chosen in code from context, so
  that a caller's class wins, where shadcn's match the attributes of the parts
  around them. Its thin scrollbar is an explicit class, where shadcn's is a
  utility of `shadcn/tailwind.css`, and it has no fades at its edges
  (`scroll-fade-x` and `scroll-fade-y`), utilities of that stylesheet too.
  `CodeBlockCopyButton` shows a check from its `copied` prop and copies
  nothing itself, where shadcn's writes to the clipboard and resets itself
  after two seconds, as a control reads no clock and no global such as
  `navigator.clipboard`. `useHighlightedCode` takes the caller's highlighter,
  language and themes, where shadcn's makes one highlighter for its module,
  with the GitHub themes and the languages that it lists, as a control uses no
  module-level singleton. The highlighter's type is the library's own
  `CodeHighlighter`, which covers only the members that the hook calls and
  which a Shiki highlighter fits, as its type test checks, so that nothing
  the library publishes imports from `shiki`. A token's colors are the
  `--shiki-light` and `--shiki-dark` variables that Shiki's dual themes give
  with `defaultColor: false`, which a class of the token's reads, and the
  grammar state that lets it continue from the lines before is the one that
  `codeToTokens` returns.

## The theme's import

This overrides the `react` rule that the theme imports nothing, because
shadcn's animation classes, such as `data-open:animate-in`, need the utilities
of `tw-animate-css`, and an app gets those utilities through the theme, which
it imports anyway. So `src/theme.css` imports `tw-animate-css`, a dependency of
the library, and the app installs nothing more for the animations.

## Checking props

This overrides the shared rule that an exported function checks each argument,
because a component passes most of its props on to Base UI,
react-day-picker or the DOM, which check them or show them as they are, and
checking each again would repeat their work. A component checks the props that
its own computation depends on, and throws with the shared rule's message, such
as a list's `count`, `rowHeight` and `selected`, a date field's `value`,
`text`, `min` and `max`, or a command's `items`, `value` and `defaultValue`,
and each item's text when `itemToStringValue` is left out. It does not check
props that only pick a look, nor children, callbacks or the props it passes
on. A function that `src/index.ts` exports, such as `buttonVariants` or
`clampDay`, checks each argument as the shared rule says, and a component that
passes a prop to it, as `Button` passes its look, throws as the function does.
A helper that only the library's own code calls takes input that its caller
has checked.

## API pages and screenshots

The library keeps its API and examples on pages under `docs/`, as the shared
documentation rules allow a large library to.

- The README says what the library is, how to set it up in an app, and shows
  one usage example and the notes that hold for every control. It has a table
  of the controls, grouped by page, with a one-line description of each and a
  link to the control's section on its group page. The table changes only
  when a control is added or removed.
- The sections of the controls are on the group pages in `docs/controls/`,
  one Markdown file for each group of related controls. A section has one
  example for each control, which shows its parts together, rather than one
  for each export, because many exports are parts that make sense only
  together, such as a dialog's trigger, content, title and footer. An export
  that stands alone, such as `cn` or `clampDay`, has its own example. A new
  control goes in the section of its group, and in the README's table.
- The README's links to the group pages are absolute
  `https://github.com/mrzli-jslib/controls/blob/master/docs/controls/...`
  links, not relative ones, because npmjs.com shows only the README and
  documents no resolving of relative links. A group page may link to the
  README and to its images with relative links, since only GitHub shows it.
- A control that has a visual look has a screenshot in the dark theme, a PNG
  in `docs/controls/images/`, shown at the top of its section. A hook, `cn`,
  `DirectionProvider` and the like have none.
- `bun run screenshots` makes every screenshot from the stories and replaces
  every image, so run it and commit the images after a change that alters how
  a control looks. It runs the tests in
  `test/component/screenshots/controls.screenshots.tsx` in Vitest's browser
  mode, with the configuration in `vitest.screenshots.config.ts`, at two
  pixels per CSS pixel. The test projects of `verify` leave them out, as they
  write into `docs/`. Each test runs a story in the dark theme, as Storybook
  shows it, does what its entry says, such as opening a popup, and saves the
  screenshot of the area it crops to. The file lists, for each control, the
  story to show, what to do in it first and what to crop to. A new control
  with a look gets an entry there. `bun run screenshots -t <pattern>` takes
  only the screenshots whose names match the pattern.
- The tests rely on two behaviors of Storybook's portable stories that its
  docs don't describe: a story's `run()` renders into the `canvasElement` it
  is given, or into portals for a story that is only a popup, and it tears
  down the story that ran before, portals included, so that nothing of it
  shows. Each screenshot test checks both, so run `bun run screenshots` after
  updating Storybook.
