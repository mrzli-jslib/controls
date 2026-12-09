# Controls

Generic React controls built on shadcn/ui and Base UI, styled with Tailwind.

The controls are shadcn's basic components in the variant built on Base UI,
adapted to a square, dense and compact look, and the generic controls built on
them, such as a date field and a list of 100,000 rows. Their icons are
`lucide-react`'s. An app may use any icons of its own.

## Using it in an app

The library is a set of React components for React 19, which it takes as a
peer dependency (`react` and `react-dom`). The date field's days are
`Temporal.PlainDate`s of `@js-temporal/polyfill`, which is a peer dependency
too, so that the app and the library share one `Temporal`. Every app also
installs `recharts` (`^3.11.0`), which the chart takes as a peer dependency.

An app that links the library, rather than installing it, gets the library's
own copies of its peer dependencies, which the library's source finds in the
library's folder: React then fails with more than one copy of React, and the
date field rejects the app's days. A Vite app, and Vitest, use one copy of each
with `resolve.dedupe`:

```ts
resolve: {
  dedupe: ['react', 'react-dom', '@js-temporal/polyfill'],
},
```

TypeScript has the same problem with React's types. Its type check reads the
library's source, and it resolves `react` and `react-dom` from the library's own
`node_modules`, so it reads the library's copy of `@types/react` as well as the
app's. When the two versions differ, the copies clash: a callback ref from the
app doesn't fit a control's `ref`. The app maps `react`, `react/*`,
`react-dom` and `react-dom/*` to its own `@types` in `compilerOptions.paths`:

```json
{
  "compilerOptions": {
    "paths": {
      "react": ["./node_modules/@types/react"],
      "react/*": ["./node_modules/@types/react/*"],
      "react-dom": ["./node_modules/@types/react-dom"],
      "react-dom/*": ["./node_modules/@types/react-dom/*"]
    }
  }
}
```

The targets are relative to the configuration that sets `paths`, or to its
`baseUrl` when it has one. Every configuration that type-checks code importing
the library needs the mapping, set in it or inherited through `extends`. One
that sets its own `paths` replaces the inherited ones, so it repeats the
mapping.

Base UI, on which the controls are built, asks the app for two styles: its
root element in a stacking context of its own, so that popups stay above the
page, and, for the backdrops on iOS 26 and later, a `body` positioned
relatively:

```css
#root {
  isolation: isolate;
}

body {
  position: relative;
}
```

Its components are styled with Tailwind classes, and it ships no compiled CSS:
the app compiles the classes with its own Tailwind 4. The app's stylesheet
imports Tailwind and the library's theme, and tells Tailwind where the
library's classes are:

```css
@import 'tailwindcss';
@import '@mrzli-jslib/controls/theme.css';
@source '../node_modules/@mrzli-jslib/controls/src';
@source '../node_modules/@mrzli-jslib/controls/dist';
```

The `@source` paths are relative to the stylesheet, here one in the app's
`src/` folder. A linked library has its classes in `src/`, and a published one
in `dist/`. Tailwind accepts a folder that doesn't exist yet, such as a linked
library's `dist/` before its first build. Tailwind's documentation doesn't
promise this; a test in the library checks it.

The theme holds the library's CSS variables, light in `:root` and dark in
`.dark`:

- the colors, shadcn's on its neutral base color: `--background`,
  `--foreground`, `--card`, `--card-foreground`, `--popover`,
  `--popover-foreground`, `--primary`, `--primary-foreground`, `--secondary`,
  `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`,
  `--accent-foreground`, `--destructive`, `--border`, `--input`, `--ring`,
  a chart's `--chart-1` to `--chart-5`, the same in the dark theme, and the
  sidebar's `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`,
  `--sidebar-accent-foreground`, `--sidebar-border` and `--sidebar-ring`,
  which are also Tailwind colors of the same names, such as `bg-muted`;
- the corners' radius, `--radius`, which is `0rem`, so that every control is
  square. Tailwind's radii, from `rounded-xs` to `rounded-4xl`, are multiples
  of it, also in the app's own classes, so a radius such as shadcn's
  `0.625rem` rounds them all in proportion.

The theme also brings the animations of the controls, those of
`tw-animate-css`, such as a dialog fading and zooming in, so the app installs
nothing more for them. The theme imports all of `tw-animate-css`, so the app's
own classes get its utilities too, such as `animate-in`, and an app that
already imports `tw-animate-css` itself can drop that import.

The app turns the dark theme on with the `dark` class on an element, such as
`<html>`, and the theme makes Tailwind's `dark:` classes follow the same class.
To change a value, the app sets its variable again after the import, such as
`--primary` or `--radius`:

```css
:root {
  --primary: oklch(0.45 0.2 260);
  --radius: 0.375rem;
}

.dark {
  --primary: oklch(0.7 0.15 260);
}
```

The theme sets no style of the page itself. An app that wants the theme's
colors on its page sets them, such as with `bg-background text-foreground` on
`<body>`.

## Usage

```tsx
import { Button, Dialog, DialogContent, DialogTitle, DialogTrigger } from '@mrzli-jslib/controls';

export function DeleteButton({ onDelete }: { readonly onDelete: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant='destructive' />}>Delete</DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete the list?</DialogTitle>
        <Button variant='destructive' onClick={onDelete}>
          Delete
        </Button>
      </DialogContent>
    </Dialog>
  );
}
```

A part of a control that opens something, such as `DialogTrigger` or
`PopoverTrigger`, renders a button, and its `render` prop renders it as another
element, such as a `Button` in a look of its own. That is Base UI's way, where
Radix uses `asChild`.

## API

Every component that renders an element takes a `className`, whose classes win
over its own of the same kind. The roots `AlertDialog`, `Combobox`,
`ContextMenu`, `Dialog`, `DirectionProvider`, `Drawer`, `DropdownMenu`,
`HoverCard`, `MessageScrollerProvider`, `Popover`, `Select`, `Sheet`,
`Toaster`, `ToastProvider`, `Tooltip` and `TooltipProvider` render none, and
neither do `ComboboxValue`, `ComboboxCollection`, `CommandCollection`,
`ContextMenuSub`, `DropdownMenuSub`, `MenubarMenu` and `MenubarSub`.

### `cn`

Joins class names, as clsx does, and drops each Tailwind class that a later one
of the same kind overrides.

```ts
cn('px-2 text-sm', isWide && 'w-full', 'px-4'); // 'text-sm w-full px-4'
```

### Button: `Button`, `buttonVariants`, `BUTTON_VARIANTS`, `BUTTON_SIZES`

`Button` is Base UI's button in a look, `variant`, one of `BUTTON_VARIANTS`
(`'default'`, `'outline'`, `'secondary'`, `'ghost'`, `'destructive'` and
`'link'`), and a size, `size`, one of `BUTTON_SIZES` (`'default'`, `'xs'`,
`'sm'`, `'lg'`, and the squares `'icon'`, `'icon-xs'`, `'icon-sm'` and
`'icon-lg'`). It is no submit button unless its `type` says so. Its types are
`ButtonProps`, `ButtonVariant` and `ButtonSize`. `buttonVariants` gives the
classes of a look and size, such as for a link that looks like a button, and
throws for a look or size that is none of the lists'; its options are
`ButtonVariantsOptions`.

```tsx
<Button variant='outline' size='sm' onClick={save}>Save</Button>
<a href='/help' className={buttonVariants({ variant: 'link' })}>Help</a>
```

### Button group: `ButtonGroup`, `ButtonGroupText`, `ButtonGroupSeparator`, `BUTTON_GROUP_ORIENTATIONS`

Buttons, and other controls such as an `Input`, joined into one bar: their
inner corners are square and they share their borders. The controls that join
are `Button` (and the controls built on it), `Toggle`, `Input`, `Textarea`,
`SelectTrigger`, `NativeSelect`, `InputGroup` and `ButtonGroupText`, and a
class for a corner or a border on one of them wins over the group's (on a
`NativeSelect`, whose class goes to its box, the `<select>` keeps the group's).
It is a group that an `aria-label` names. Its `orientation` is one of
`BUTTON_GROUP_ORIENTATIONS` (`'horizontal'` by default, and `'vertical'`). A
`ButtonGroupText` is text in a box like a button's, and a
`ButtonGroupSeparator` a line between two parts. Its types are
`ButtonGroupProps`, `ButtonGroupTextProps` and `ButtonGroupOrientation`.

```tsx
<ButtonGroup aria-label='Zoom'>
  <Button variant='outline' size='icon' aria-label='Zoom out'>
    <Minus />
  </Button>
  <Button variant='outline' size='icon' aria-label='Zoom in'>
    <Plus />
  </Button>
</ButtonGroup>
```

### `Input` and `Textarea`

A text field, Base UI's input, as tall as a button, and a field of several
lines that grows with its text. Both fill the width of their box unless a
class gives another.

```tsx
<Input value={name} onChange={(event) => { setName(event.target.value); }} />
<Textarea defaultValue='Notes' className='w-96' />
```

### `DraftField`

An `Input` that edits a draft of its `value` and applies it: the text typed
applies, through `onApply`, on Enter and when the field loses the focus, not
while it is typed, and only when it differs from `value`. Esc drops the draft
and shows the applied text again. Enter and Esc take the focus away, and
`onDone` is called once the editing has ended. A caller's `onBlur` and
`onKeyDown` run first, and a key handler that calls `preventDefault()` keeps
the field's own Enter and Esc from acting. The field shows the page's `value`
whenever it is not being edited, so a page that does not accept the text
applied leaves the field showing the old one. It throws when `value` is not a
string. Its props are `DraftFieldProps`, an `Input`'s without `value`,
`defaultValue` and `onChange`.

```tsx
<DraftField
  aria-label='Crates'
  value={String(count)}
  onApply={(text) => {
    const crates = Number.parseInt(text, 10);
    if (Number.isInteger(crates)) {
      setCount(crates);
    }
  }}
/>
```

### Input group: `InputGroup`, `InputGroupInput`, `InputGroupTextarea`, `InputGroupAddon`, `InputGroupButton`, `InputGroupText`, `INPUT_GROUP_ADDON_ALIGNS`, `INPUT_GROUP_BUTTON_SIZES`

The box of a field with addons beside it, in the look of an `Input`, with a
focus ring while its `InputGroupInput` or `InputGroupTextarea` has the focus.
An `InputGroupAddon` stands before the input (`align='inline-start'`, the
default) or after it, or above or below it, one of `INPUT_GROUP_ADDON_ALIGNS`, and
holds an icon, an `InputGroupText` or an `InputGroupButton`, whose size is one
of `INPUT_GROUP_BUTTON_SIZES`. A click on an addon, other than on a button,
focuses the input. The box is a group that an `aria-label` names. Base UI's
fields, such as a combobox's, render their input group as an `InputGroup`
through their `render` prop, and mark it with `data-disabled` while they are
disabled. A caller can also set it to `true`, which only dims the group, so
the caller disables its input and buttons too. In such a group, a disabled
button dims itself, and an addon dims its elements that neither are nor hold
a button, so text beside a button goes in an `InputGroupText`. Its types are
`InputGroupProps`, `InputGroupAddonProps`, `InputGroupButtonProps`,
`InputGroupAlign` and `InputGroupButtonSize`.

```tsx
<InputGroup className='w-64'>
  <InputGroupInput aria-label='Search' placeholder='Search' />
  <InputGroupAddon>
    <Search />
  </InputGroupAddon>
  <InputGroupAddon align='inline-end'>
    <InputGroupButton size='icon-xs' aria-label='Clear'>
      <X />
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### Input OTP: `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`, `REGEXP_ONLY_DIGITS`, `REGEXP_ONLY_CHARS`, `REGEXP_ONLY_DIGITS_AND_CHARS`

A field for a one-time code, built on `input-otp`: one hidden `<input>`, which
takes the code with the browser's autofill, pasting and keyboard, under boxes
that show its characters. `InputOTP` takes the number of characters in
`maxLength`, the code as a string in `value` and `onChange`, and a `pattern`,
such as `REGEXP_ONLY_DIGITS`, which it applies to each change. Its
`className` goes to the hidden input, and `containerClassName` to the box
around the slots, which dims while it is disabled. Each `InputOTPSlot` shows
the character at its `index`, and throws for an index that names no slot and
outside an `InputOTP`.
`InputOTPGroup` joins its slots' boxes, and `InputOTPSeparator` is a dash
between groups. Its props are `InputOTPProps` and `InputOTPSlotProps`.

```tsx
<InputOTP maxLength={4} pattern={REGEXP_ONLY_DIGITS} value={code} onChange={setCode}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={2} />
    <InputOTPSlot index={3} />
  </InputOTPGroup>
</InputOTP>
```

### Native select: `NativeSelect`, `NativeSelectOption`, `NativeSelectOptGroup`, `NATIVE_SELECT_SIZES`

The browser's `<select>` in the look of an input, its size one of
`NATIVE_SELECT_SIZES` (`'default'` and `'sm'`, typed `NativeSelectSize`), with
options that stay readable in the dark theme. Its props are
`NativeSelectProps`.

```tsx
<NativeSelect
  value={unit}
  onChange={(event) => {
    setUnit(event.target.value);
  }}
>
  <NativeSelectOptGroup label='Calendar'>
    <NativeSelectOption value='day'>Day</NativeSelectOption>
    <NativeSelectOption value='week'>Week</NativeSelectOption>
  </NativeSelectOptGroup>
</NativeSelect>
```

### Select: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectGroupLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`, `SELECT_SIZES`

Base UI's select: a button that shows the picked item and opens a popup list
of items to pick from. `Select` takes the props of Base UI's root as they are.
The picked item is its `value`, or with `multiple` its values, kept by the
select unless the caller keeps it, with `onValueChange`. With `items`, a list
of `{ value, label }` or a record of labels by value, its `SelectValue` shows
the picked item's label rather than its value, or its `placeholder` while none
is picked. With `name`, it sends its value with a form.

`SelectTrigger` is the button, in the look of an input, its size one of
`SELECT_SIZES` (`'default'` and `'sm'`, typed `SelectSize`), named by
`aria-label` or by a `<label>` whose `htmlFor` is its `id`. `SelectContent` is
the popup, as wide as the trigger and at least 128 px, whose list scrolls
with an arrow at the end it scrolls toward. It overlaps the trigger so that
the picked item stands over the trigger's value, unless `alignItemWithTrigger`
is `false`, and then stands below it. Its items go in `SelectGroup`s, each
under a `SelectGroupLabel` when it has one, with `SelectSeparator`s between
them. A `SelectItem` shows a check mark while it is picked. The props of the
parts are `SelectTriggerProps` and `SelectContentProps`.

```tsx
const UNITS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
];

export function UnitPicker() {
  const [unit, setUnit] = useState<string | null>('day');
  return (
    <Select items={UNITS} value={unit} onValueChange={setUnit}>
      <SelectTrigger aria-label='Unit' className='w-32'>
        <SelectValue placeholder='Pick a unit' />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {UNITS.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
```

### `Checkbox`

Base UI's checkbox, named by a `<label>` around it.

```tsx
<label className='flex items-center gap-1.5'>
  <Checkbox checked={shown} onCheckedChange={setShown} />
  Show the grid
</label>
```

### Dialog: `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`, `DialogPortal`, `DialogOverlay`

Base UI's dialog. `DialogContent` is the box over a backdrop, in a portal, with
a close button unless `showCloseButton` is `false` (its props are
`DialogContentProps`). `DialogFooter` holds the buttons and adds a Close button
with `showCloseButton` (`DialogFooterProps`). `DialogContent` is at most as
tall as the page less 1 rem above and below, and scrolls what does not fit; a
`className` such as `max-h-[60vh]` sets another maximum. A `DialogBody` between
the header and the footer, as a child of `DialogContent`, scrolls alone then, so
the header, the footer and the close button stay in view. A body inside another
element, such as a `<form>`, scrolls with the whole content, so for a form,
Base UI's `render` prop renders the content itself as the `<form>`, as below.
`DialogPortal` and `DialogOverlay` are the portal and the backdrop that
`DialogContent` brings, for a dialog that builds its own box.

```tsx
<Dialog>
  <DialogTrigger render={<Button variant='outline' />}>Rename</DialogTrigger>
  <DialogContent render={<form onSubmit={save} />}>
    <DialogHeader>
      <DialogTitle>Rename the list</DialogTitle>
      <DialogDescription>The name shows in the menu.</DialogDescription>
    </DialogHeader>
    <DialogBody>
      <Input name='name' defaultValue='Favorites' />
    </DialogBody>
    <DialogFooter>
      <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
      <Button type='submit'>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Alert dialog: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogMedia`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogBody`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogPortal`, `AlertDialogOverlay`, `ALERT_DIALOG_SIZES`

Base UI's alert dialog: a dialog that needs the user's answer before they go
on, such as to confirm an action. `AlertDialogContent` is the box over a
backdrop, in a portal, in one of `ALERT_DIALOG_SIZES` (`'default'` and
`'sm'`), and its header, media and footer follow its size: a `'default'`
dialog puts its media beside the title on a screen at least 640 px wide, and
an `'sm'` one puts its buttons side by side. `AlertDialogCancel` is a `Button`
that closes the dialog, outlined unless its `variant` says otherwise.
`AlertDialogAction` is a `Button` that does not close it, as shadcn's does not,
so its caller keeps the dialog's `open` and closes it there. As the dialog's,
`AlertDialogContent` is at most as tall as the page less 1 rem above and
below, a `className` such as `max-h-[60vh]` sets another maximum, and an
`AlertDialogBody` that is a child of `AlertDialogContent` scrolls alone when
it reaches it; for a form, `render={<form onSubmit={submit} />}` on the content
keeps the body its child. Its types are
`AlertDialogContentProps`, `AlertDialogCancelProps` and `AlertDialogSize`.

```tsx
<AlertDialog open={open} onOpenChange={setOpen}>
  <AlertDialogTrigger render={<Button variant='destructive' />}>Delete</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogMedia>
        <Trash2 />
      </AlertDialogMedia>
      <AlertDialogTitle>Delete the list?</AlertDialogTitle>
      <AlertDialogDescription>Its fruits stay in the other lists.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction
        variant='destructive'
        onClick={() => {
          remove();
          setOpen(false);
        }}
      >
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### Sheet: `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter`, `SheetClose`, `SHEET_SIDES`

Base UI's dialog shown as a panel at a side of the page, for content that adds
to the page, such as settings. `SheetContent` stands at the side that its
`side` says, one of `SHEET_SIDES` (`'right'` when left out), over a backdrop,
with a close button unless `showCloseButton` is `false`. At the left or the
right it is as tall as the page and three quarters as wide, at most 384 px on
a screen at least 640 px wide; at the top or the bottom it is as wide as the
page and at most as tall as the page less 2 rem, which a `className` such as
`max-h-[60vh]` replaces. A `SheetBody` between the header and the footer, at
any side, takes the room that is left and scrolls when its content is taller,
so the header, the footer and the close button stay in view; without one, or
with one inside another element, such as a `<form>`, the whole sheet scrolls.
For a form, `render={<form onSubmit={save} />}` on `SheetContent` keeps the
body its child. `SheetFooter` stands at its end. Its types are `SheetContentProps` and
`SheetSide`.

```tsx
<Sheet>
  <SheetTrigger render={<Button variant='outline' />}>Settings</SheetTrigger>
  <SheetContent side='left'>
    <SheetHeader>
      <SheetTitle>Settings</SheetTitle>
      <SheetDescription>They apply to every list.</SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <Button onClick={save}>Save</Button>
      <SheetClose render={<Button variant='outline' />}>Cancel</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
```

### Drawer: `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerFooter`, `DrawerClose`, `DrawerSwipeHandle`, `DrawerPortal`, `DrawerOverlay`

Base UI's drawer: a panel that slides in from an edge of the page, which a
swipe toward that edge closes. It stands at the bottom unless its
`swipeDirection` names another edge: `'up'` for the top, `'left'` or
`'right'`. A drawer at the bottom stops at the heights of its `snapPoints`
when it has them. `Drawer` takes Base UI's root props and `showSwipeHandle`,
which adds a `DrawerSwipeHandle` at the edge that a swipe pulls (its props are
`DrawerProps`). `DrawerContent` is the panel, over a backdrop while the drawer
is modal, as it is unless `modal` is `false`, and throws outside a `Drawer`. A
drawer opened from another stacks in front of it. `DrawerPortal` and
`DrawerOverlay` are the portal and the backdrop that `DrawerContent` brings.

```tsx
<Drawer showSwipeHandle>
  <DrawerTrigger render={<Button variant='outline' />}>Filters</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Filters</DrawerTitle>
      <DrawerDescription>Shown in the list.</DrawerDescription>
    </DrawerHeader>
    <DrawerFooter>
      <Button onClick={apply}>Apply</Button>
      <DrawerClose render={<Button variant='outline' />}>Cancel</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

### Popover: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`

Base UI's popover. `PopoverContent` stands below its trigger, centered, unless
`side` and `align` say otherwise, or by another element given as `anchor`, such
as a field beside the trigger. Its props are `PopoverContentProps`.

```tsx
<Popover>
  <PopoverTrigger render={<Button variant='outline' />}>Filters</PopoverTrigger>
  <PopoverContent align='start'>
    <PopoverHeader>
      <PopoverTitle>Filters</PopoverTitle>
      <PopoverDescription>Shown in the list.</PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>
```

### Hover card: `HoverCard`, `HoverCardTrigger`, `HoverCardContent`

Base UI's preview card: a box beside a link, `HoverCardTrigger`, shown while
the pointer rests on the link or the link has the focus, such as a preview of
the page the link goes to. It opens after the trigger's `delay` (600 ms when
left out) and closes after its `closeDelay` (300 ms). Keyboard and screen
reader users don't reach the box, so the link's page holds what it shows.
`HoverCardContent` stands below the link, centered, unless `side` and `align`
say otherwise; its props are `HoverCardContentProps`.

```tsx
<HoverCard>
  <HoverCardTrigger href='/fruits/Apple'>Apple</HoverCardTrigger>
  <HoverCardContent>A round fruit that grows on trees.</HoverCardContent>
</HoverCard>
```

### Tooltip: `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`

Base UI's tooltip, shown while the pointer rests on its trigger or the trigger
has the focus. A page puts one `TooltipProvider` around its controls, whose
`delay` is 0 when left out. `TooltipContent` stands above its trigger unless
`side` says otherwise; its props are `TooltipContentProps`.

```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger render={<Button variant='ghost' size='icon' />}>
      <Info />
    </TooltipTrigger>
    <TooltipContent>What the list shows</TooltipContent>
  </Tooltip>
</TooltipProvider>
```

### Command: `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandGroupLabel`, `CommandCollection`, `CommandItem`, `CommandShortcut`, `CommandSeparator`, `CommandDialog`

A searchable list of commands, Base UI's autocomplete shown in place.
`Command` takes the items as data, in `items`: a flat list, or groups that
each hold their items in `items`. What is typed in `CommandInput` filters
them, and `CommandList` renders those that match through its child, a
function of an item or of a group. A group shows only while some of its items
match, and with only those, so a line drawn before each group but the first,
by the index that the list's child gets, stays between the groups shown. A
`CommandGroup` takes its group's items and renders them through a
`CommandCollection`, under its `CommandGroupLabel`. `CommandEmpty` shows while
no item matches.

An item matches when its text contains the typed text, without the spaces at
its ends, as the `contains` of Base UI's `Autocomplete.useFilter()` compares
them in `locale`, unless `filter` decides otherwise. Its text is the item
itself when it is a string, its `label` when it is a `{ value, label }`
object, or what `itemToStringValue` makes of it. While the typed text is empty
or only spaces, every item shows, and `filter` is not called. The command
keeps the typed text, from `defaultValue`, unless `value` and `onValueChange`
keep it outside, and a change that `onValueChange` cancels leaves it as it
is. It throws when `items` is not an array or holds both groups and other
entries, when an item is neither a string nor an object with a string `label`
and `itemToStringValue` is left out, or when `value` or `defaultValue` is not
a string.

The first item that matches is highlighted, and the arrow keys move the
highlight. A click on a `CommandItem`, or Enter while it is highlighted, runs
its `onClick`, and the typed text stays as it is. `CommandItem` shows a check
mark while `data-checked` is `true`. `CommandDialog` puts a command in a
dialog, such as a command palette. Their props are `CommandProps`, for a flat
list, `CommandGroupedProps`, for groups, and `CommandDialogProps`.

```tsx
interface Item {
  readonly value: string;
  readonly label: string;
}

interface Group {
  readonly label: string;
  readonly items: readonly Item[];
}

const GROUPS: readonly Group[] = [
  {
    label: 'Fruits',
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'cherry', label: 'Cherry' },
    ],
  },
  { label: 'Pages', items: [{ value: 'settings', label: 'Settings' }] },
];

export function GoTo({ onGo }: { readonly onGo: (value: string) => void }) {
  return (
    <Command items={GROUPS} className='w-48'>
      <CommandInput placeholder='Fruit' />
      <CommandEmpty>No such fruit</CommandEmpty>
      <CommandList>
        {(group: Group, index: number) => (
          <Fragment key={group.label}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup items={group.items}>
              <CommandGroupLabel>{group.label}</CommandGroupLabel>
              <CommandCollection>
                {(item: Item) => (
                  <CommandItem
                    key={item.value}
                    value={item}
                    onClick={() => {
                      onGo(item.value);
                    }}
                  >
                    {item.label}
                    {item.value === 'settings' && <CommandShortcut>⌘S</CommandShortcut>}
                  </CommandItem>
                )}
              </CommandCollection>
            </CommandGroup>
          </Fragment>
        )}
      </CommandList>
    </Command>
  );
}
```

### Combobox: `Combobox`, `ComboboxInput`, `ComboboxContent`, `ComboboxList`, `ComboboxItem`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxCollection`, `ComboboxSeparator`, `ComboboxTrigger`, `ComboboxValue`, `ComboboxChips`, `ComboboxChipList`, `ComboboxChip`, `ComboboxChipsInput`

Base UI's combobox: a field whose typed text filters a popup list of items to
pick from. `Combobox` takes the props of Base UI's root as they are, such as
the items as data, in `items`, a flat list or groups. The picked item is its
`value` and the typed text its `inputValue`, each kept by the combobox unless
the caller keeps it, with `onValueChange` and `onInputValueChange`. While the
typed text is still the picked item's label, such as when the popup opens on
a picked item, every item shows. Otherwise an item shows when its label
contains the typed text, unless `filter` gives a rule of its own.
`autoHighlight` highlights the first item that matches while the user types.
`disabled` disables the whole field, with its buttons.

`ComboboxInput` is the field, with a button at its end that opens the popup
unless `showTrigger` is `false`, and, with `showClear`, Base UI's button that
clears the value, there while Base UI shows it. Its `className` styles the
field's box, such as its width, and its other props go to the input.
`ComboboxContent` is the popup, below the field and as wide as it, or below
and as wide as the trigger when the field is in the popup. It holds
`ComboboxEmpty`, which shows while no item matches, and `ComboboxList`, which
renders the items that match through its child, a function of an item or of a
group. A group is a `ComboboxGroup` with the group's items, a
`ComboboxGroupLabel` and a `ComboboxCollection` that renders them. A
`ComboboxItem` shows a check mark while it is picked.

`ComboboxTrigger` and `ComboboxValue` make a button that shows the picked item
and opens a popup that holds the field. `ComboboxChips`, `ComboboxChipList`,
`ComboboxChip` and `ComboboxChipsInput` are the field of a combobox with
`multiple`, and `ComboboxContent` stands below the chips' box. A press in the
box focuses its input. `ComboboxChipList`'s child renders a `ComboboxChip` for
each picked item, without a `key`, and a chip's remove button is named by
`removeLabel`, such as `Remove Astro`. With `limit`, the list shows that many
chips and a chip such as `+2` for the others while the field has no focus,
and every chip while it has. `moreLabel` names that chip for assistive
technology, `2 more` by default. The child's parameter is a `string` unless
it states another type, such as an object of the items. A chip keeps its
element while its value stays picked: a picked object is known by the
combobox's `itemToStringValue` when it has one, and otherwise by its identity,
so a combobox whose caller passes new objects equal to the picked ones takes
an `itemToStringValue`. The props of the parts
are `ComboboxInputProps`, `ComboboxContentProps`, `ComboboxChipListProps` and
`ComboboxChipProps`.

```tsx
const FRAMEWORKS = ['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro'];

export function FrameworkPicker() {
  const [framework, setFramework] = useState<string | null>(null);
  return (
    <Combobox items={FRAMEWORKS} value={framework} onValueChange={setFramework}>
      <ComboboxInput placeholder='Pick a framework' showClear className='w-48' />
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export function FrameworksPicker() {
  const [frameworks, setFrameworks] = useState<string[]>([]);
  return (
    <Combobox items={FRAMEWORKS} multiple value={frameworks} onValueChange={setFrameworks}>
      <ComboboxChips className='w-64'>
        <ComboboxChipList limit={3}>
          {(value) => <ComboboxChip removeLabel={`Remove ${value}`}>{value}</ComboboxChip>}
        </ComboboxChipList>
        <ComboboxChipsInput placeholder='Add a framework' />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>No framework found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
```

### Dropdown menu: `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`, `DropdownMenuPortal`, `MENU_ITEM_VARIANTS`

Base UI's menu: a button, `DropdownMenuTrigger`, that opens a popup of
actions and settings, `DropdownMenuContent`, below it and as wide as it, at
least 128 px. `DropdownMenu` takes the props of Base UI's menu root as they
are. The arrow keys move between the items, and typing jumps to an item by
its text.

A `DropdownMenuItem` runs its `onClick` and closes the menu. Its look is one
of `MENU_ITEM_VARIANTS` (`'default'` and `'destructive'`, typed
`MenuItemVariant`), and an icon before its text and a `DropdownMenuShortcut`
after it line up. A `DropdownMenuCheckboxItem` is ticked or not, and a
`DropdownMenuRadioItem` is one choice of its `DropdownMenuRadioGroup`, each
with a check mark while on, and each leaves the menu open. Items go in a
`DropdownMenuGroup` under a `DropdownMenuLabel`, with a
`DropdownMenuSeparator` between groups. An item or a label with `inset` lines
its text up with that of the items that start with an icon. A
`DropdownMenuSub` is a submenu, opened by its `DropdownMenuSubTrigger` into its
`DropdownMenuSubContent`. The props of the parts are
`DropdownMenuContentProps`, `DropdownMenuItemProps`,
`DropdownMenuCheckboxItemProps`, `DropdownMenuRadioItemProps`,
`DropdownMenuLabelProps` and `DropdownMenuSubTriggerProps`.

```tsx
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant='outline' />}>Actions</DropdownMenuTrigger>
  <DropdownMenuContent className='w-48'>
    <DropdownMenuItem onClick={rename}>
      <Pencil />
      Rename
      <DropdownMenuShortcut>F2</DropdownMenuShortcut>
    </DropdownMenuItem>
    <DropdownMenuCheckboxItem checked={showLabels} onCheckedChange={setShowLabels}>
      Show labels
    </DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant='destructive' onClick={remove}>
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### Context menu: `ContextMenu`, `ContextMenuTrigger`, `ContextMenuContent`, `ContextMenuItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuGroup`, `ContextMenuLabel`, `ContextMenuSeparator`, `ContextMenuShortcut`, `ContextMenuSub`, `ContextMenuSubTrigger`, `ContextMenuSubContent`, `ContextMenuPortal`

Base UI's context menu: an area, `ContextMenuTrigger`, that opens a popup of
actions and settings, `ContextMenuContent`, at the pointer on a right click or
a long press, as wide as its items and at least 128 px. `ContextMenu` takes
the props of Base UI's context menu root as they are. Its items and other
parts are those of the dropdown menu, under the context menu's names, with
the same props, and an item's look is one of `MENU_ITEM_VARIANTS`. Users may
not find a context menu, so its actions are also elsewhere on the page. The
props of the parts are `ContextMenuContentProps`, `ContextMenuItemProps`,
`ContextMenuCheckboxItemProps`, `ContextMenuRadioItemProps`,
`ContextMenuLabelProps` and `ContextMenuSubTriggerProps`.

```tsx
<ContextMenu>
  <ContextMenuTrigger className='h-32 border border-dashed'>The chart</ContextMenuTrigger>
  <ContextMenuContent className='w-48'>
    <ContextMenuItem onClick={copy}>
      Copy image
      <ContextMenuShortcut>⌘C</ContextMenuShortcut>
    </ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem variant='destructive' onClick={remove}>
      Remove
    </ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

### Menubar: `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarContent`, `MenubarItem`, `MenubarCheckboxItem`, `MenubarRadioGroup`, `MenubarRadioItem`, `MenubarGroup`, `MenubarLabel`, `MenubarSeparator`, `MenubarShortcut`, `MenubarSub`, `MenubarSubTrigger`, `MenubarSubContent`, `MenubarPortal`

Base UI's menubar: a row of menus, as an application's are, each a
`MenubarMenu` with a `MenubarTrigger` in the bar and a `MenubarContent` below
it, as wide as its items and at least 128 px. The left and right arrow keys
move between the triggers. The menus are the dropdown menu's, under the
menubar's names, with the same props, except that a `MenubarCheckboxItem` and
a `MenubarRadioItem` have their check mark at their start and take no
`inset`.

```tsx
<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem onClick={save}>
        Save
        <MenubarShortcut>⌘S</MenubarShortcut>
      </MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>View</MenubarTrigger>
    <MenubarContent>
      <MenubarCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
        Show the grid
      </MenubarCheckboxItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

### Navigation menu: `NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `navigationMenuTriggerStyle`

Base UI's navigation menu: a `<nav>` with a `NavigationMenuList` of
`NavigationMenuItem`s, each a `NavigationMenuTrigger` that opens its
`NavigationMenuContent` while the pointer rests on it or after a click on it,
or a `NavigationMenuLink`. The contents show in one popup below the triggers,
which changes its size to that of each content, aligned with the trigger's
start unless `align` says otherwise. `NavigationMenu` takes the props of Base
UI's root, such as `value`, the value of the item whose content is open, and
`onValueChange`; its props are `NavigationMenuProps`. A link with `active` is
the current page, and its `render` prop renders it as another element, such
as a router's link. `navigationMenuTriggerStyle()` returns the classes of a
trigger, for a link in the list that should look like one.

```tsx
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Fruits</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul className='grid w-72 grid-cols-2'>
          <li>
            <NavigationMenuLink href='/citrus'>Citrus</NavigationMenuLink>
          </li>
          <li>
            <NavigationMenuLink href='/berries'>Berries</NavigationMenuLink>
          </li>
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href='/docs' className={navigationMenuTriggerStyle()}>
        Docs
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

### Tabs: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `tabsListVariants`, `TABS_LIST_VARIANTS`, `TABS_ORIENTATIONS`

Base UI's tabs: a `TabsList` of `TabsTrigger`s, each showing the `TabsContent`
with the same `value` while it is the active tab, and the arrow keys move
between the triggers. `Tabs` takes the props of Base UI's root, such as
`value`, `defaultValue` (the first tab's when left out), `onValueChange` and
`orientation`, `'horizontal'` or `'vertical'`. A `TabsList` is a muted box
(`variant='default'`) or tabs on the page with a line below the active one
(`variant='line'`), 28 px tall; `tabsListVariants()` returns its classes. Its
props are `TabsListProps`.

```tsx
<Tabs defaultValue='chart'>
  <TabsList>
    <TabsTrigger value='chart'>Chart</TabsTrigger>
    <TabsTrigger value='table'>Table</TabsTrigger>
  </TabsList>
  <TabsContent value='chart'>The chart.</TabsContent>
  <TabsContent value='table'>The table.</TabsContent>
</Tabs>
```

### Breadcrumb: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`

The path to the current page: a `<nav>` named `breadcrumb` (an `aria-label` of
your own replaces the name) with a `BreadcrumbList` of `BreadcrumbItem`s. Each
holds a `BreadcrumbLink` to an earlier page, whose `render` prop renders it as
another element such as a router's link, the `BreadcrumbPage` of the current
page, or a `BreadcrumbEllipsis` for steps left out. A `BreadcrumbSeparator`
stands between two items and shows a chevron, or its children.

```tsx
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href='/'>Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Recipes</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

### Pagination: `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`

A bar of links to pages: a `<nav>` named `pagination` (an `aria-label` of your
own replaces the name), centered in its box, with a `PaginationContent` of
`PaginationItem`s. Each holds a `PaginationLink`, a link that looks like a
button, a 28 px square unless `size` says another of `BUTTON_SIZES`, outlined
and with `aria-current='page'` while `isActive` is `true`. `PaginationPrevious`
and `PaginationNext` are links with an arrow, named `Go to previous page` and
`Go to next page`, whose `text` shows on a screen at least 640 px wide; a
`PaginationEllipsis` marks pages left out. The links are `<a>`s, and their
`render` prop renders them as another element, such as a router's link, or a
`<button>` for a pager that changes the page without an `href`
(`render={<button type='button' />}` with an `onClick`), which the keyboard
reaches where an `<a>` without an `href` is skipped. The props of the links are
`PaginationLinkProps` and `PaginationStepProps`.

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href='?page=1' />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href='?page=1'>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href='?page=2' isActive>
        2
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href='?page=3' />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

### Sidebar: `SidebarProvider`, `Sidebar`, `SidebarTrigger`, `SidebarRail`, `SidebarInset`, `SidebarInput`, `SidebarHeader`, `SidebarFooter`, `SidebarSeparator`, `SidebarContent`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuSkeleton`, `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton`, `useSidebar`, `SIDEBAR_SIDES`, `SIDEBAR_VARIANTS`, `SIDEBAR_COLLAPSIBLES`, `SIDEBAR_STATES`, `SIDEBAR_MENU_BUTTON_VARIANTS`, `SIDEBAR_MENU_BUTTON_SIZES`, `SIDEBAR_MENU_SUB_BUTTON_SIZES`

A page's navigation panel. `SidebarProvider` is the box of the page, a row
with the `Sidebar` and a `SidebarInset`, the page's `<main>`, and holds
whether the sidebar is open: from `defaultOpen` (`true` when left out), or as
`open` says while the app keeps it, and it calls `onOpenChange`. A
`SidebarTrigger`, a `SidebarRail` on the sidebar's edge, or Ctrl+B (Cmd+B on a
Mac) toggles it. `useSidebar()` gives the app's own parts its state and
`toggleSidebar`, and throws outside a provider. The library keeps the state in
no cookie: an app that keeps it between visits saves it in `onOpenChange` and
passes it back in `defaultOpen`.

On a screen at least 768 px wide, the `Sidebar` stands at its `side`
(`'left'` when left out), as tall as the screen and 256 px wide. Collapsed, it
slides off the page, or, with `collapsible='icon'`, narrows to 44 px, its menu
buttons' icons, whose `tooltip`s then show; with `collapsible='none'` it stays.
Its `variant` is a panel against the edge (`'sidebar'`), one floating inside
it (`'floating'`), or a panel on the sidebar's color beside an inset that
floats on it (`'inset'`). On a narrower screen, it is a sheet that the trigger
opens. The variables `--sidebar-width` and `--sidebar-width-icon`, set in the
provider's `style`, change the widths. The sidebar's outer element is a
Tailwind `group` with `data-state`, `data-collapsible`, `data-side` and
`data-variant`, so the app's own parts follow it, such as with
`group-data-[collapsible=icon]:hidden`.

In the sidebar, a `SidebarHeader` and a `SidebarFooter` stand around a
`SidebarContent` that scrolls, with `SidebarSeparator`s and a `SidebarInput`.
A `SidebarGroup` holds a `SidebarGroupLabel`, a `SidebarGroupAction` and a
`SidebarGroupContent`. A `SidebarMenu` is a list of `SidebarMenuItem`s, each
with a `SidebarMenuButton`, 28 px tall unless its `size` says otherwise, on
the accent colors while `isActive`, and beside it a `SidebarMenuAction`, a
`SidebarMenuBadge`, or a `SidebarMenuSub` of `SidebarMenuSubButton` links. A
`SidebarMenuSkeleton` stands in for an item that is loading, its text as wide
as `textWidth` says. The label, the actions and the buttons take Base UI's
`render` prop, such as a router's link. The props are `SidebarProviderProps`,
`SidebarProps`, `SidebarMenuButtonProps`, `SidebarMenuActionProps`,
`SidebarMenuSkeletonProps` and `SidebarMenuSubButtonProps`, `useSidebar`
returns a `SidebarContextValue`, and the types of the lists are `SidebarSide`,
`SidebarVariant`, `SidebarCollapsible`, `SidebarState`,
`SidebarMenuButtonVariant`, `SidebarMenuButtonSize` and
`SidebarMenuSubButtonSize`.

```tsx
<SidebarProvider defaultOpen={saved} onOpenChange={save}>
  <Sidebar collapsible='icon'>
    <SidebarHeader>
      <SidebarInput placeholder='Search' />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Files</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href='/documents' />} isActive tooltip='Documents'>
                <FileText />
                <span>Documents</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>12</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
  </SidebarInset>
</SidebarProvider>
```

### `useIsMobile`

Whether the screen is narrower than 768 px, Tailwind's `md` breakpoint, below
which the sidebar is a sheet. A component that calls it renders again when
that changes, and it is `false` when the page is rendered on a server.

```tsx
const isMobile = useIsMobile();
```

### `Separator`

Base UI's separator, a line 1 px thick in the border color: horizontal and as
wide as its box, or, with `orientation='vertical'`, as tall as its row.

```tsx
<div className='flex h-4 items-center gap-2'>
  Chart
  <Separator orientation='vertical' />
  Table
</div>
```

### `Label`

A `<label>` in small, medium-weight text. It names a control through `htmlFor`,
and dims while a control before it with the `peer` class, which a `Checkbox`
has, is disabled.

```tsx
<Label htmlFor='fruit'>Fruit</Label>
<Input id='fruit' />
```

### Kbd: `Kbd`, `KbdGroup`

A key of the keyboard as a small muted box, and a row of keys that make a
shortcut. Inside a `TooltipContent` a `Kbd` takes the tooltip's colors.

```tsx
<KbdGroup>
  <Kbd>Ctrl</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>
```

### Badge: `Badge`, `badgeVariants`, `BADGE_VARIANTS`

A small label, a `<span>` in a look, `variant`, one of `BADGE_VARIANTS`
(`'default'`, `'secondary'`, `'destructive'`, `'outline'`, `'ghost'` and
`'link'`). Its `render` prop renders it as another element, such as a link.
`badgeVariants` gives the classes of a look, and throws for one that is none of
the list's. Its types are `BadgeProps`, `BadgeVariant` and
`BadgeVariantsOptions`.

```tsx
<Badge variant='secondary'>Beta</Badge>
<Badge render={<a href='/changes' />}>What is new</Badge>
```

### `Skeleton`

A pulsing muted box that stands in for content that is loading. Its classes give
its size and shape.

```tsx
<Skeleton className='h-4 w-40' />
```

### `Spinner`

Lucide's spinning circle, 16 px, with the role `status` and the name
`Loading`, which `aria-label` replaces.

```tsx
<Button disabled>
  <Spinner data-icon='inline-start' />
  Saving
</Button>
```

### `AspectRatio`

A positioned box that keeps the ratio of its width to its height, `ratio`, so
that a child can fill it with `absolute inset-0`. It throws for a `ratio` that
is not a positive, finite number. Its props are `AspectRatioProps`.

```tsx
<AspectRatio ratio={16 / 9} className='w-64'>
  <img src={cover} alt='' className='absolute inset-0 size-full object-cover' />
</AspectRatio>
```

### `ScrollArea`

Base UI's scroll area: a box whose content scrolls when it is larger than the
box, with scrollbars of its own, 8 px wide, which look the same in every
browser. A scrollbar is there only while the content overflows in its
direction. Give the box a size through `className`. The viewport takes the
keyboard focus, which a ring shows, so the keyboard can scroll it.

```tsx
<ScrollArea className='h-48 w-64 border border-border'>
  <ul className='p-2'>
    <li>Apple</li>
    <li>Cherry</li>
  </ul>
</ScrollArea>
```

### Resizable: `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle`

Panels whose sizes the user changes by dragging the handles between them, or
with the arrow keys on a handle, built on `react-resizable-panels`. A
`ResizablePanelGroup` puts its panels side by side, or above each other with
`orientation='vertical'`, and fills the box it is in, so the caller sizes that
box: `react-resizable-panels` sets the group's size inline, which a class
can't change. A panel's sizes, such as `defaultSize`, `minSize` and
`maxSize`, are pixels as numbers and percentages of the group as strings,
such as `'30%'`, and its `className` goes to the element inside it that holds
its children. A `ResizableHandle` is a 1 px line, with a grip in its middle
with `withHandle` (its props are `ResizableHandleProps`).

```tsx
<div className='h-48 border border-border'>
  <ResizablePanelGroup>
    <ResizablePanel defaultSize='30%' minSize='20%'>
      Folders
    </ResizablePanel>
    <ResizableHandle withHandle />
    <ResizablePanel>Files</ResizablePanel>
  </ResizablePanelGroup>
</div>
```

### Direction: `DirectionProvider`, `useDirection`

Base UI's direction provider, which sets the reading direction of the controls
inside it, `direction='ltr'` (left to right, when left out) or `'rtl'` (right
to left), so that their keys and placement follow it, such as the left arrow
moving a slider's thumb toward its end from right to left. It renders no
element and sets neither the `dir` attribute nor CSS's `direction`, so the app
sets `dir` on an element around it too. `useDirection()` returns the direction
of the nearest provider, `'ltr'` outside one, such as for a part that a portal
renders outside the element with `dir`.

```tsx
<div dir='rtl'>
  <DirectionProvider direction='rtl'>
    <Slider defaultValue={30} />
  </DirectionProvider>
</div>
```

### Collapsible: `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`

Base UI's collapsible: content that its trigger shows and hides. It is open
while `open` says so, or, without `open`, from a click on the trigger until
the next. `CollapsibleContent` leaves the page while it is hidden, unless it
has `keepMounted`, or `hiddenUntilFound`, with which the browser's search in
the page finds it and opens it. Like shadcn's, its parts add no classes of
their own.

```tsx
<Collapsible>
  <CollapsibleTrigger render={<Button variant='ghost' />}>Details</CollapsibleTrigger>
  <CollapsibleContent>Picked on 2024-02-14.</CollapsibleContent>
</Collapsible>
```

### Accordion: `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`

Base UI's accordion: a column of items in a box with a border, each a trigger
that shows and hides its content, with a chevron that points down while the
content is hidden. One item is open at a time, unless `multiple` is `true`.
Its `value`, `defaultValue` and `onValueChange` hold the list of the open
items' `value`s, and `Accordion` is generic in their type. The content grows
to its height as it opens, and its `className` styles the box inside it that
holds the content.

```tsx
<Accordion defaultValue={['fees']}>
  <AccordionItem value='fees'>
    <AccordionTrigger>What are the fees?</AccordionTrigger>
    <AccordionContent>None for a day pass.</AccordionContent>
  </AccordionItem>
  <AccordionItem value='hours'>
    <AccordionTrigger>When is it open?</AccordionTrigger>
    <AccordionContent>From 9:30 to 16:00.</AccordionContent>
  </AccordionItem>
</Accordion>
```

### Card: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`, `CARD_SIZES`

A box for related content, on the theme's card color with a thin ring. `size`
is one of `CARD_SIZES` (`'default'` and `'sm'`), which set its padding. Its
props are `CardProps`, and its size's type is `CardSize`.

```tsx
<Card className='w-72'>
  <CardHeader>
    <CardTitle>Favorites</CardTitle>
    <CardDescription>The fruits you like.</CardDescription>
    <CardAction>
      <Button size='xs'>Add</Button>
    </CardAction>
  </CardHeader>
  <CardContent>Apple, Cherry</CardContent>
  <CardFooter>12 fruits</CardFooter>
</Card>
```

### Chart: `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `CHART_TOOLTIP_INDICATORS`

A box for a chart of `recharts`, which fills it, 16 by 9 unless a class gives
it another aspect ratio, or `aspect-auto` and a size, as in the example. Its
`config` names each series or category by its key, with
a `label`, an `icon` and a `color` (a `ChartConfig` of `ChartConfigEntry`s),
and the container sets each color as the CSS variable `--color-<key>`, for
the chart's series, such as `fill='var(--color-apples)'`. A color that
follows the theme, such as `var(--chart-1)`, follows the dark theme too. The
container gives the chart's grid, axes, cursor and reference lines the
theme's colors, through `recharts`' theme, and a series that sets no color
the theme's chart color at the place of its `dataKey` among all the chart's
`dataKey`s in sorted order, the colors repeating after the fifth. The theme
has five of them, `--chart-1` to `--chart-5`, which are also Tailwind colors,
such as `bg-chart-1`.
`ChartTooltip` and `ChartLegend` are `recharts`' `Tooltip` and `Legend`, and
`ChartTooltipContent` and `ChartLegendContent` their content, which shows the
labels of `config`. The tooltip marks each value with an `indicator`, one of
`CHART_TOOLTIP_INDICATORS`. Their props are `ChartContainerProps`,
`ChartTooltipContentProps` and `ChartLegendContentProps`.

The chart itself, such as a `BarChart` with its `Bar`s, comes from `recharts`,
which every app installs (`^3.11.0`), as a peer dependency of the library,
so that both share one copy: the container's theme and size reach only a
chart of the same copy. A Vite app that links the library adds
`'recharts'` to `resolve.dedupe`, as it does React.

```tsx
const config: ChartConfig = {
  apples: { label: 'Apples', color: 'var(--chart-1)' },
  pears: { label: 'Pears', color: 'var(--chart-2)' },
};

<ChartContainer config={config} className='aspect-auto h-48 w-full'>
  <BarChart data={days}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey='day' />
    <ChartTooltip content={<ChartTooltipContent />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Bar dataKey='apples' fill='var(--color-apples)' />
    <Bar dataKey='pears' fill='var(--color-pears)' />
  </BarChart>
</ChartContainer>;
```

### Carousel: `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`, `useCarousel`, `CAROUSEL_ORIENTATIONS`

A carousel built on Embla (`embla-carousel-react`): a row of slides, of which
it shows as many as fit, and which the user swipes or drags, moves with the
buttons, or moves with the arrow keys while the focus is in it, the up and
down ones when it is vertical. A `CarouselItem` is as wide as the carousel
unless a class gives it another size, such as `basis-1/3`, and the slides
stand 8 px apart. `Carousel` takes Embla's options in `opts` and its plugins
in `plugins`, moves up and down with `orientation='vertical'`, and gives
Embla's API to `setApi` (its props are `CarouselProps`, and the types are
`CarouselApi`, `CarouselOptions`, `CarouselPlugin` and
`CarouselOrientation`). `CarouselPrevious` and `CarouselNext` take a
`Button`'s props, stand outside the carousel and are disabled at its ends.
`useCarousel` returns the state and the functions that move the carousel
(`CarouselContextValue`), for controls of the app's own. `Carousel` throws
for an `orientation` that is not one of `CAROUSEL_ORIENTATIONS`.

```tsx
<Carousel opts={{ loop: true }} className='w-48'>
  <CarouselContent>
    <CarouselItem>Monday</CarouselItem>
    <CarouselItem>Tuesday</CarouselItem>
    <CarouselItem>Wednesday</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

### Alert: `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`, `ALERT_VARIANTS`

A box with the role `alert` that tells the user something. Its look, `variant`,
is one of `ALERT_VARIANTS` (`'default'` and `'destructive'`). An icon as its
first child gets a column of its own. Its props are `AlertProps`, and its look's
type is `AlertVariant`.

```tsx
<Alert variant='destructive'>
  <TriangleAlert />
  <AlertTitle>The save failed</AlertTitle>
  <AlertDescription>Check the connection and try again.</AlertDescription>
  <AlertAction>
    <Button size='xs'>Retry</Button>
  </AlertAction>
</Alert>
```

### Toast: `Toaster`, `createToastManager`, `useToastManager`, `ToastProvider`, `ToastPortal`, `ToastViewport`, `Toast`, `ToastContent`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`

Base UI's toast: short messages that show at the bottom of the page, at its
bottom right on a screen at least 640 px wide, stack, and close after their
`timeout`, 5 s when left out. `Toaster` goes
around the app and shows each toast with an icon for its `type` (`'success'`,
`'info'`, `'warning'`, `'error'` or `'loading'`), its `title` and
`description`, a button for its `actionProps` when it has them, and a close
button. A component inside it shows a toast with `useToastManager().add`.
Code outside React's tree shows one with the `add` of a manager from
`createToastManager`, given to the `Toaster` as its `toastManager`; the
library has no manager of its own. `ToastProvider`, `ToastPortal`,
`ToastViewport` and the parts of a toast build a toaster of another layout.
`ToastAction` and `ToastClose` take the `variant` and `size` of their `Button`
(their props are `ToastActionProps` and `ToastCloseProps`).

```tsx
const toasts = createToastManager();

<Toaster toastManager={toasts}>{app}</Toaster>;

toasts.add({
  title: 'Deleted the list',
  type: 'success',
  actionProps: { children: 'Undo', onClick: restore },
});
```

### Progress: `Progress`, `ProgressLabel`, `ProgressValue`, `ProgressTrack`, `ProgressIndicator`

Base UI's progress bar. `Progress` renders its track and the filled part after
its children, such as a `ProgressLabel`, which names it, and a `ProgressValue`,
which shows the formatted value. A `value` of `null` is a bar of unknown
progress.

```tsx
<Progress value={40} className='w-64'>
  <ProgressLabel>Uploading</ProgressLabel>
  <ProgressValue />
</Progress>
```

### Radio group: `RadioGroup`, `RadioGroupItem`

Base UI's radio group, of which one item is selected, and which the arrow keys
move through. The group is named by `aria-label`, and each item by a `<label>`
around it. Its value is the `value` of the selected item, of any type.

```tsx
<RadioGroup aria-label='Size' value={size} onValueChange={setSize}>
  <label className='flex items-center gap-1.5'>
    <RadioGroupItem value='small' />
    Small
  </label>
  <label className='flex items-center gap-1.5'>
    <RadioGroupItem value='large' />
    Large
  </label>
</RadioGroup>
```

### Slider: `Slider`

Base UI's slider: a thumb for a number `value`, or one for each number of an
array, a range, which the arrow keys and a drag move. `getThumbAriaLabel` names
the thumbs, and `getThumbAriaValueText(value, index)` words each thumb's value
for assistive technology, such as a date for a range over dates.
`getThumbLabel(value, index)` shows a label above a thumb while it is hovered,
dragged or focused, which reaches past the slider's box and which assistive
technology skips, as it reads the value text. Its track stands out on a dark
page. It is as wide as its box, or, with `orientation='vertical'`, as tall,
unless `className` gives it a width or a height, such as `w-48` or `h-48`. A
vertical slider is at least 160 px tall, also when `className` gives a smaller
height. A press a few pixels above or below a horizontal track, or beside a
vertical one, moves the nearest thumb there, as a press on the track does. This
makes a horizontal slider 12 px taller, and a vertical one 12 px wider when it
is only as wide as its track, such as in a flex row. The look is unchanged. It
throws when `value` or `defaultValue` is neither a finite number nor a
non-empty array of finite numbers. Its props are `SliderProps`.

```tsx
<Slider
  className='w-48'
  value={range}
  onValueChange={setRange}
  getThumbAriaLabel={(index) => (index === 0 ? 'From' : 'To')}
  getThumbAriaValueText={(value) => `Day ${value}`}
  getThumbLabel={(value) => `Day ${value}`}
/>
```

### Switch: `Switch`, `SWITCH_SIZES`

Base UI's switch, named by a `<label>` around it. Its `size` is one of
`SWITCH_SIZES` (`'default'` and `'sm'`). Its props are `SwitchProps`, and its
size's type is `SwitchSize`.

```tsx
<label className='flex items-center gap-1.5'>
  <Switch checked={live} onCheckedChange={setLive} />
  Live updates
</label>
```

### Toggle: `Toggle`, `toggleVariants`, `TOGGLE_VARIANTS`, `TOGGLE_SIZES`

Base UI's toggle, a button that is pressed or not. Its look, `variant`, is one of
`TOGGLE_VARIANTS` (`'default'` and `'outline'`), and its `size` one of
`TOGGLE_SIZES` (`'sm'`, `'default'` and `'lg'`). It throws for another look or
size. `toggleVariants` gives their classes, for an element that should look
like a toggle. Its props are `ToggleProps`, and the types of its look, its size and the
options of `toggleVariants` are `ToggleVariant`, `ToggleSize` and
`ToggleVariantsOptions`.

```tsx
<Toggle aria-label='Bold' pressed={bold} onPressedChange={setBold}>
  <Bold />
</Toggle>
```

### Toggle group: `ToggleGroup`, `ToggleGroupItem`

Base UI's toggle group, whose items the arrow keys move between: one is pressed
at a time, or any number with `multiple`, and the value is the array of the
`value`s of the pressed items. Its `variant` and `size` apply to every item,
over the item's own, which an item has when the group gives none. Its
`spacing` is the space between the items in units of 4 px, and `0` joins them
into one bar. It throws for a `spacing` that is not a non-negative, finite
number, and its items for a look or size that is not one of the lists. Its
props are `ToggleGroupProps`, and its items' `ToggleGroupItemProps`.

```tsx
<ToggleGroup aria-label='Text style' multiple variant='outline' spacing={0}>
  <ToggleGroupItem value='bold' aria-label='Bold'>
    <Bold />
  </ToggleGroupItem>
  <ToggleGroupItem value='italic' aria-label='Italic'>
    <Italic />
  </ToggleGroupItem>
</ToggleGroup>
```

### Field: `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldContent`, `FieldTitle`, `FieldGroup`, `FieldSet`, `FieldLegend`, `FieldSeparator`, `FIELD_ORIENTATIONS`, `FIELD_LEGEND_VARIANTS`

The layout of a form field: a control with its label, help text and error. A
`Field` is a group that an `aria-label` names, and lays out its parts as its
`orientation` says, one of
`FIELD_ORIENTATIONS` (`'vertical'`, `'horizontal'`, and `'responsive'`, a row
once its `FieldGroup` is wide enough). A `FieldGroup` is a column of fields, a
`FieldSet` a `<fieldset>` named by its `FieldLegend`, whose look is one of
`FIELD_LEGEND_VARIANTS`. A `FieldError` shows its children, or the messages of
its `errors`, such as a form library's, and nothing when it has neither. A
field with `data-invalid='true'` shows its text in the destructive color, and
one with `data-disabled='true'` dims its label. Its types are `FieldProps`,
`FieldLegendProps`, `FieldErrorProps`, `FieldErrorItem`, `FieldOrientation` and
`FieldLegendVariant`.

```tsx
<FieldGroup className='w-64'>
  <Field>
    <FieldLabel htmlFor='fruit'>Fruit</FieldLabel>
    <Input id='fruit' />
    <FieldDescription>The fruit, such as Apple.</FieldDescription>
    <FieldError errors={errors} />
  </Field>
</FieldGroup>
```

### Item: `Item`, `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`, `ItemHeader`, `ItemFooter`, `ItemGroup`, `ItemSeparator`, `ITEM_VARIANTS`, `ITEM_SIZES`, `ITEM_MEDIA_VARIANTS`

A row for a piece of content with a media, a title, a description and
actions, such as an entry of a list. Its look is one of `ITEM_VARIANTS`
(`'default'`, `'outline'` and `'muted'`) and its size one of `ITEM_SIZES`
(`'default'`, `'sm'` and `'xs'`). An `ItemMedia` is plain, or an icon or an
image, one of `ITEM_MEDIA_VARIANTS`. An `Item` is a `<div>`, and its `render`
prop renders it as another element, such as a link. An `ItemGroup` is a column
of items with an `ItemSeparator` between them. Its types are `ItemProps`,
`ItemMediaProps`, `ItemVariant`, `ItemSize` and `ItemMediaVariant`.

```tsx
<Item variant='outline' className='w-96'>
  <ItemMedia variant='icon'>
    <File />
  </ItemMedia>
  <ItemContent>
    <ItemTitle>report.pdf</ItemTitle>
    <ItemDescription>Uploaded today.</ItemDescription>
  </ItemContent>
  <ItemActions>
    <Button size='sm'>Open</Button>
  </ItemActions>
</Item>
```

### Empty: `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`, `EMPTY_MEDIA_VARIANTS`

The state of a part of the page that has nothing to show yet, such as an
empty list: a centered column with a header, which holds a media, a title and
a description, and the actions under it. Its border is dashed in the theme's
border color, and shows once a `border` class gives it a width. An
`EmptyMedia` is plain or an icon in a muted square, one of
`EMPTY_MEDIA_VARIANTS`. Its types are `EmptyMediaProps` and
`EmptyMediaVariant`.

```tsx
<Empty className='border'>
  <EmptyHeader>
    <EmptyMedia variant='icon'>
      <Inbox />
    </EmptyMedia>
    <EmptyTitle>No messages</EmptyTitle>
    <EmptyDescription>New messages show up here.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button size='sm'>Refresh</Button>
  </EmptyContent>
</Empty>
```

### Avatar: `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`, `AVATAR_SIZES`

Base UI's avatar: a picture of a user or another entity, whose `AvatarImage`
shows once it has loaded, and whose `AvatarFallback`, such as initials, shows
until then and when the image fails or is left out. Its `size` is one of
`AVATAR_SIZES` (`'default'`, `'sm'` and `'lg'`). An `AvatarBadge` marks its
corner, and an `AvatarGroup` overlaps several, ending in an
`AvatarGroupCount`. Its types are `AvatarProps` and `AvatarSize`.

```tsx
<Avatar>
  <AvatarImage src='/people/ada.png' alt='Ada' />
  <AvatarFallback>AL</AvatarFallback>
</Avatar>
```

### Message: `Message`, `MessageGroup`, `MessageAvatar`, `MessageContent`, `MessageHeader`, `MessageFooter`, `MESSAGE_ALIGNS`

One message of a conversation: a `MessageAvatar` beside a `MessageContent`,
which holds a `MessageHeader`, the message's `Bubble`s or `Attachment`s, and a
`MessageFooter`. Its `align` is one of `MESSAGE_ALIGNS` (`'start'` and
`'end'`): at the end the message is mirrored, as a message that the user wrote
is. A `MessageGroup` stacks messages. Its types are `MessageProps` and
`MessageAlign`.

```tsx
<MessageGroup>
  <Message>
    <MessageAvatar>
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
    </MessageAvatar>
    <MessageContent>
      <MessageHeader>Ada, 10:41</MessageHeader>
      <Bubble variant='muted'>
        <BubbleContent>Which fruit is in season?</BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
  <Message align='end'>
    <MessageContent>
      <Bubble>
        <BubbleContent>Plums.</BubbleContent>
      </Bubble>
      <MessageFooter>Read, 10:43</MessageFooter>
    </MessageContent>
  </Message>
</MessageGroup>
```

### Bubble: `Bubble`, `BubbleContent`, `BubbleReactions`, `BubbleGroup`, `BUBBLE_VARIANTS`, `BUBBLE_ALIGNS`, `BUBBLE_REACTIONS_SIDES`, `BUBBLE_REACTIONS_ALIGNS`

A bubble of a conversation: a `Bubble` holds a `BubbleContent` with the text,
and `BubbleReactions` over one of its edges. Its `variant` is one of
`BUBBLE_VARIANTS` and its `align` one of `BUBBLE_ALIGNS`; a bubble in a
`Message` at the end side stands at the end whatever its `align`. The reactions'
`side` is one of `BUBBLE_REACTIONS_SIDES` and their `align` one of
`BUBBLE_REACTIONS_ALIGNS`. `BubbleContent`'s `render` prop renders it as
another element, such as a link or a `<button>`, which then also shows the hover
and the focus. A `BubbleGroup` stacks bubbles. Its types are `BubbleProps`,
`BubbleReactionsProps`, `BubbleVariant`, `BubbleAlign`, `BubbleReactionsSide`
and `BubbleReactionsAlign`.

```tsx
<Bubble variant='muted'>
  <BubbleContent>The orange crate is in the kitchen.</BubbleContent>
  <BubbleReactions>
    <span>+2</span>
  </BubbleReactions>
</Bubble>
```

### Attachment: `Attachment`, `AttachmentMedia`, `AttachmentContent`, `AttachmentTitle`, `AttachmentDescription`, `AttachmentActions`, `AttachmentAction`, `AttachmentTrigger`, `AttachmentGroup`, `ATTACHMENT_STATES`, `ATTACHMENT_SIZES`, `ATTACHMENT_ORIENTATIONS`, `ATTACHMENT_MEDIA_VARIANTS`

A file that goes with a message, or is about to: a card with an
`AttachmentMedia` (an icon or an image), an `AttachmentContent` with its
`AttachmentTitle` and `AttachmentDescription`, and `AttachmentActions`, whose
`AttachmentAction`s are ghost `Button`s. Its `state` is one of
`ATTACHMENT_STATES` (`'idle'`, `'uploading'`, `'processing'`, `'error'` and
`'done'`), its `size` one of `ATTACHMENT_SIZES`, its `orientation` one of
`ATTACHMENT_ORIENTATIONS`, and the media's `variant` one of
`ATTACHMENT_MEDIA_VARIANTS`. An `AttachmentTrigger` covers the card, so that
pressing it does something, and an `AttachmentGroup` scrolls several sideways.
Its types are `AttachmentProps`, `AttachmentMediaProps`, `AttachmentState`,
`AttachmentSize`, `AttachmentOrientation` and `AttachmentMediaVariant`.

```tsx
<Attachment>
  <AttachmentMedia>
    <FileText />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>fruit-list.txt</AttachmentTitle>
    <AttachmentDescription>2 KB</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentAction aria-label='Remove fruit-list.txt'>
      <X />
    </AttachmentAction>
  </AttachmentActions>
</Attachment>
```

### Marker: `Marker`, `MarkerIcon`, `MarkerContent`, `markerVariants`, `MARKER_VARIANTS`

A line of muted text in a conversation that is not a message, such as the day, a
change of topic or a note, with an optional `MarkerIcon` before its
`MarkerContent`. Its `variant` is one of `MARKER_VARIANTS`: plain (`'default'`),
between two lines (`'separator'`) or above one (`'border'`). It is a `<div>`;
its `render` prop renders it as another element, such as a link, which is then
underlined. `markerVariants({ variant, className })` returns its classes, for
an element that should look like a marker. Its types are `MarkerProps`,
`MarkerVariant` and `MarkerVariantsOptions`.

```tsx
<Marker variant='separator'>
  <MarkerContent>Yesterday</MarkerContent>
</Marker>
```

### Trace: `Trace`, `TraceLine`, `TraceIcon`, `TraceTitle`, `TraceDescription`, `TraceCollapsible`, `TraceCollapsibleTrigger`, `TraceCollapsibleContent`, `TRACE_STATUSES`

A list of the steps that something took, such as what an assistant did before it
answered. Each `TraceLine` has a `TraceIcon`, a `TraceTitle` and a
`TraceDescription` in a row of muted text, and a `status`, one of
`TRACE_STATUSES`: `'running'` pulses the title, `'error'` is in the destructive
color and `'pending'` is dimmed. A `TraceCollapsible` is the library's
`Collapsible`: its `TraceCollapsibleTrigger` around a line opens its
`TraceCollapsibleContent` and turns a chevron. Its types are `TraceLineProps`
and `TraceStatus`.

```tsx
<Trace>
  <TraceLine status='running'>
    <TraceTitle>Looking up the plums</TraceTitle>
  </TraceLine>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine>
        <TraceTitle>Looked up the pears</TraceTitle>
        <TraceDescription>1.2 s</TraceDescription>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
```

### Code block: `CodeBlock`, `CodeBlockHeader`, `CodeBlockTitle`, `CodeBlockActions`, `CodeBlockCopyButton`, `CodeBlockContent`, `CodeBlockLine`, `CodeBlockFooter`, `useHighlightedCode`, `CODE_BLOCK_VARIANTS`, `CODE_BLOCK_SIZES`, `CODE_BLOCK_LINE_VARIANTS`

A box of code, such as a file or a command's output. `CodeBlock`, outlined
or in the destructive color (`variant`, one of `CODE_BLOCK_VARIANTS`), in one
of `CODE_BLOCK_SIZES`, holds a `CodeBlockContent`, which scrolls, with a
`CodeBlockHeader` and its `CodeBlockTitle` above it and a `CodeBlockFooter`
below it when it has them. The content's children are the code, or its
`CodeBlockLine`s, each with a look of `CODE_BLOCK_LINE_VARIANTS`, such as a
line added in a diff. With `lineNumbers` it numbers its lines from
`startLine`, and with `wrap` long lines wrap. A `CodeBlockActions` ends the
header or the footer, or, as a child of the block, stands over the code and
shows on hover. `CodeBlockCopyButton` shows a check while `copied` is `true`,
and copies nothing itself: its `onClick` writes the code to the clipboard.

`useHighlightedCode` highlights code with a highlighter, one node for each
line. The app creates the highlighter, with the languages and the light and
dark themes that it needs, and passes it, `undefined` while it loads, when
the lines are the plain text, as they are for a language that the highlighter
didn't load. The highlighter is a `CodeHighlighter`, which a Shiki
highlighter fits, as does anything else with its members that also tokenizes
`'ansi'`, so the library doesn't need `shiki`: an app that highlights code
with it installs it itself.
While the code streams in, only its new lines are highlighted. Its props are
`CodeBlockProps`, `CodeBlockContentProps`, `CodeBlockLineProps` and
`CodeBlockCopyButtonProps`, and its types `CodeHighlighting`,
`CodeHighlightingThemes`, `CodeHighlighter`, `CodeHighlighterTokensOptions`,
`CodeHighlighterTokens`, `CodeHighlighterToken`, `CodeBlockVariant`,
`CodeBlockSize` and `CodeBlockLineVariant`.

```tsx
const highlighter = await createHighlighterCore({
  themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
  langs: [import('shiki/langs/typescript.mjs')],
  engine: createJavaScriptRegexEngine(),
});

function FruitsFile({ code }: { readonly code: string }) {
  const [copied, setCopied] = useState(false);
  const lines = useHighlightedCode(code, {
    highlighter,
    language: 'typescript',
    themes: { light: 'github-light', dark: 'github-dark' },
  });
  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>fruits.ts</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton
            copied={copied}
            onClick={() => {
              void navigator.clipboard.writeText(code).then(() => setCopied(true));
            }}
          />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
```

### Message scroller: `MessageScrollerProvider`, `MessageScroller`, `MessageScrollerViewport`, `MessageScrollerContent`, `MessageScrollerItem`, `MessageScrollerButton`, `useMessageScroller`, `useMessageScrollerScrollable`, `useMessageScrollerVisibility`, `MESSAGE_SCROLLER_BUTTON_DIRECTIONS`

A conversation that scrolls, built on `@shadcn/react`'s message scroller.
`MessageScrollerProvider` holds its state: it starts at the latest message,
or where `defaultScrollPosition` says (`'start'`, `'end'` or
`'last-anchor'`), and follows new messages with `autoScroll`.
`MessageScroller` fills its box, which needs a height of its own, and holds a
`MessageScrollerViewport`, a region that the keyboard scrolls, with a
`MessageScrollerContent`, a log of `MessageScrollerItem`s 12 px apart. An
item's `messageId` lets `useMessageScroller` scroll to it and
`useMessageScrollerVisibility` report it, and `scrollAnchor` marks the start
of a turn. A `MessageScrollerButton` scrolls to the latest message, or to the
first with `direction='start'`, and shows only while there is something to
scroll toward. `useMessageScrollerScrollable` tells the edges that the
viewport can scroll toward. Its props are `MessageScrollerButtonProps`, and
its types `MessageScrollerCommands`, `MessageScrollerScrollOptions`,
`MessageScrollerScrollable`, `MessageScrollerVisibilityState` and
`MessageScrollerButtonDirection`.

```tsx
<div className='h-80'>
  <MessageScrollerProvider autoScroll>
    <MessageScroller>
      <MessageScrollerViewport>
        <MessageScrollerContent>
          {messages.map((message) => (
            <MessageScrollerItem key={message.id} messageId={message.id}>
              <Message>
                <MessageContent>
                  <Bubble>
                    <BubbleContent>{message.text}</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  </MessageScrollerProvider>
</div>
```

### Questionnaire: `Questionnaire`, `QuestionnaireProgress`, `QuestionnaireItem`, `QuestionnaireTitle`, `QuestionnaireDescription`, `QuestionnaireChoices`, `QuestionnaireChoice`, `QuestionnaireChoiceDescription`, `QuestionnaireInput`, `QuestionnaireError`, `QuestionnaireActions`, `QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext`, `QuestionnaireSubmit`

A form that asks its questions one at a time, built on `@shadcn/react`'s
questionnaire. `Questionnaire` is a `<form>` whose `QuestionnaireItem`s each
hold a question: a `QuestionnaireTitle`, an optional
`QuestionnaireDescription`, and `QuestionnaireChoices` of
`QuestionnaireChoice`s, radio buttons or, in an item that is `multiple`,
checkboxes, or a `QuestionnaireInput` for a text answer. An item's `name` is
the field of its answers, which `onSubmit` reads with `FormData`. An item that
is `required` must be answered, and its `QuestionnaireError` says so.
`QuestionnaireProgress` shows "Question 1 of 3". `QuestionnaireActions` holds
`QuestionnairePrevious`, `QuestionnaireSkip`, `QuestionnaireNext` and
`QuestionnaireSubmit`, each shown only where it applies, and each a button
whose `variant` and `size` are a `Button`'s. With `shortcuts`, letters or
numbers pick the choices. The buttons' props are `QuestionnaireActionProps`.

```tsx
<Questionnaire
  onSubmit={(event) => {
    event.preventDefault();
    save(new FormData(event.currentTarget));
  }}
>
  <QuestionnaireProgress />
  <QuestionnaireItem name='fruit' required>
    <QuestionnaireTitle>Which fruit do you like?</QuestionnaireTitle>
    <QuestionnaireChoices>
      <QuestionnaireChoice value='apple'>Apple</QuestionnaireChoice>
      <QuestionnaireChoice value='pear'>Pear</QuestionnaireChoice>
    </QuestionnaireChoices>
    <QuestionnaireError />
  </QuestionnaireItem>
  <QuestionnaireActions>
    <QuestionnairePrevious />
    <QuestionnaireSkip />
    <QuestionnaireNext />
    <QuestionnaireSubmit />
  </QuestionnaireActions>
</Questionnaire>
```

### Table: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`

A table of compact rows, in a box that scrolls it when it is wider. A row with
`data-state='selected'` has the muted background. `containerClassName` styles
the box, such as with a height, so that it also scrolls the rows. With
`sticky`, a `TableHeader` stays on top while the rows scroll, with all its
rows, muted, and with its lines drawn as inset shadows so that they stay with
it. A `TableHead`'s own classes win over the header's. Its props are
`TableProps` and `TableHeaderProps`.

```tsx
<Table containerClassName='max-h-64'>
  <TableHeader sticky>
    <TableRow>
      <TableHead>Fruit</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow data-state='selected'>
      <TableCell>Apple</TableCell>
    </TableRow>
  </TableBody>
  <TableCaption>The fruit list.</TableCaption>
</Table>
```

### Sortable head: `SortableHead`, `SORT_DIRECTIONS`

A heading cell of a `Table` that sorts its column: a ghost button, reachable
with Tab and pressed with Enter or Space, whose text is the head's, followed by
an arrow that points up for an ascending column and down for a descending one.
A column that is not sorted keeps the room of the arrow, so that the head does
not grow when it is sorted, and the cell says its `direction` with
`aria-sort`. The direction is one of `SORT_DIRECTIONS` (`'none'`,
`'ascending'` and `'descending'`, typed `SortDirection`). The page holds the
sort and decides what `onSort` does with it. It works in a `TableHeader` with
`sticky` too. It throws when `direction` is not one of `SORT_DIRECTIONS`. Its
props are `SortableHeadProps`, a `TableHead`'s without `onClick` and
`aria-sort`.

```tsx
<SortableHead
  className='text-right'
  direction={sort.column === 'weight' ? sort.direction : 'none'}
  onSort={() => {
    setSort(nextSort(sort, 'weight'));
  }}
>
  Weight
</SortableHead>
```

### Calendar: `Calendar`, `CalendarDayButton`

react-day-picker's `DayPicker`, whose days are `Date`s at the local midnight,
with its props (typed `CalendarProps`). `CalendarDayButton` is the button of a
day, for a calendar whose `components` give a day button of its own.

```tsx
<Calendar mode='single' selected={day} onSelect={setDay} captionLayout='dropdown' />
```

### Date field: `DateField`, `parseDayOrUndefined`, `clampDay`

`DateField` is a day typed as `YYYY-MM-DD`, with a button that opens a
calendar of the days from `min` to `max`. The page keeps the field's day, the
one it last committed, as `value` (`undefined` for none), and its text, as
`text`. It decides what Enter or leaving the field (`onCommit`) does with the
text, such as setting the day from a text that is a day, and keeping a text
that is not, so that the user sees it. A day picked in the calendar comes as
`onPick`. The calendar opens on `value`, or on `max` while there is none, and a `value` outside `min` and `max` shows as the nearer
of the two. It throws when `value` is neither a `Temporal.PlainDate` nor
`undefined`, `text` is not a string or `max` is before `min`. Its props are
`DateFieldProps`.

Esc closes the field's calendar when it is open. Otherwise the field has typed
text to drop while its text differs from `value`'s `YYYY-MM-DD`, or `''` while
there is no day, also after the user leaves the field and comes back to it. It
then calls `onTextChange` with that text, as for any edit, so the page stays the
owner of the text and does not repeat the reset. The field leaves the input
without `onCommit`, and calls `onCancel`, which is optional, for what else the
page wants on an Esc, such as moving the focus. it. An Esc that closes the calendar or drops typed text doesn't reach an
enclosing dialog, or another Base UI popup, so the dialog stays open. The next
Esc, with nothing left to undo, closes the dialog. The app needs nothing around
the field for this.

`parseDayOrUndefined` reads a day typed as `YYYY-MM-DD`, and gives `undefined`
for any other text or a day that does not exist. `clampDay` brings a day within
a range of days.

```tsx
<DateField
  value={day}
  text={text}
  onTextChange={setText}
  onCommit={() => {
    go(parseDayOrUndefined(text.trim()));
  }}
  min={first}
  max={last}
  onPick={(picked) => {
    setText(picked.toString());
    go(picked);
  }}
  title='Go to a date'
/>
```

```ts
parseDayOrUndefined('2024-02-29')?.toString(); // '2024-02-29'
parseDayOrUndefined('2023-02-29'); // undefined
const min = Temporal.PlainDate.from('2024-01-01');
const max = Temporal.PlainDate.from('2024-12-31');
clampDay(Temporal.PlainDate.from('2025-03-01'), min, max).toString(); // '2024-12-31'
```

### `IconButton` and `ICON_BUTTON_SIZES`

A square, outlined `Button` that shows only an icon. Its `title` says what it
does, as its tooltip and its accessible name, unless `label` gives a shorter
name. `danger` shows it in the destructive color under the pointer. Its size is
one of `ICON_BUTTON_SIZES` (`'icon'`, `'icon-xs'`, `'icon-sm'` and
`'icon-lg'`, typed `IconButtonSize`). Its props are `IconButtonProps`.

```tsx
<IconButton title='Delete the list' icon={<Trash2 />} danger onClick={remove} />
```

### `TextButton`

A `<button type='button'>` that reads as the text around it, such as a name in
a table cell that shows its details: it takes the text's font and color, the
pointer on hover, and an underline while hovered, both only while it is enabled. It is never a form's submit
button. Its props are `TextButtonProps`, a `<button>`'s without `type`.

```tsx
<TextButton
  title='Show its details'
  onClick={() => {
    show('apple');
  }}
>
  Apple
</TextButton>
```

### `Heading`

A screen's or a panel's heading, an `<h2>`, small and muted, with no margin of
its own. Its props are `HeadingProps`.

```tsx
<Heading title='12 undecided of 40'>12/40</Heading>
```

### `FadingScroll`

A box that scrolls its content up and down, its top and bottom edges fading
out while more of the content is past them. Its props are `FadingScrollProps`.

```tsx
<FadingScroll className='min-h-0 flex-1'>
  {items.map((item) => (
    <div key={item.id}>{item.name}</div>
  ))}
</FadingScroll>
```

### `VirtualList`

A list of rows that are all one height, which draws only those on screen and a
few beyond them. The selected row has `data-state='selected'` and the muted
background, and comes into view when it or the rows change. `rowClassName`
styles each row's box, such as its look while selected. It throws when `count`
is not a non-negative integer, `rowHeight` not a positive finite number, or
`selected` neither `undefined` nor a non-negative integer. Its props are
`VirtualListProps`.

```tsx
<VirtualList
  className='min-h-0 flex-1'
  count={items.length}
  rowHeight={24}
  selected={selected}
  renderRow={(index) => <div className='px-2'>{items[index]?.name}</div>}
/>
```

## License

MIT. See [LICENSE](LICENSE).
