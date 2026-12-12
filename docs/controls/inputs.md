# Inputs and forms

Text fields, selects, choices, the date controls, and the layout of a form. Back to the [README](../../README.md).

## `Input` and `Textarea`

![input](images/input.png)

![textarea](images/textarea.png)

A text field, Base UI's input, as tall as a button, and a field of several
lines that grows with its text. Both fill the width of their box unless a
class gives another.

```tsx
<Input value={name} onChange={(event) => { setName(event.target.value); }} />
<Textarea defaultValue='Notes' className='w-96' />
```

## `DraftField`

![DraftField](images/draft-field.png)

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

## Input group: `InputGroup`, `InputGroupInput`, `InputGroupTextarea`, `InputGroupAddon`, `InputGroupButton`, `InputGroupText`, `INPUT_GROUP_ADDON_ALIGNS`, `INPUT_GROUP_BUTTON_SIZES`

![Input group](images/input-group.png)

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

## Input OTP: `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`, `REGEXP_ONLY_DIGITS`, `REGEXP_ONLY_CHARS`, `REGEXP_ONLY_DIGITS_AND_CHARS`

![Input OTP](images/input-otp.png)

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

## Native select: `NativeSelect`, `NativeSelectOption`, `NativeSelectOptGroup`, `NATIVE_SELECT_SIZES`

![Native select](images/native-select.png)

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

## Select: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectGroupLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`, `SELECT_SIZES`

![Select](images/select.png)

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

## `Checkbox`

![Checkbox](images/checkbox.png)

Base UI's checkbox, named by a `<label>` around it.

```tsx
<label className='flex items-center gap-1.5'>
  <Checkbox checked={shown} onCheckedChange={setShown} />
  Show the grid
</label>
```

## `Label`

![Label](images/label.png)

A `<label>` in small, medium-weight text. It names a control through `htmlFor`,
and dims while a control before it with the `peer` class, which a `Checkbox`
has, is disabled.

```tsx
<Label htmlFor='fruit'>Fruit</Label>
<Input id='fruit' />
```

## Radio group: `RadioGroup`, `RadioGroupItem`

![Radio group](images/radio-group.png)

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

## Slider: `Slider`

![Slider](images/slider.png)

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

## Switch: `Switch`, `SWITCH_SIZES`

![Switch](images/switch.png)

Base UI's switch, named by a `<label>` around it. Its `size` is one of
`SWITCH_SIZES` (`'default'` and `'sm'`). Its props are `SwitchProps`, and its
size's type is `SwitchSize`.

```tsx
<label className='flex items-center gap-1.5'>
  <Switch checked={live} onCheckedChange={setLive} />
  Live updates
</label>
```

## Field: `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldContent`, `FieldTitle`, `FieldGroup`, `FieldSet`, `FieldLegend`, `FieldSeparator`, `FIELD_ORIENTATIONS`, `FIELD_LEGEND_VARIANTS`

![Field](images/field.png)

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

## Calendar: `Calendar`, `CalendarDayButton`

![Calendar](images/calendar.png)

react-day-picker's `DayPicker`, whose days are `Date`s at the local midnight,
with its props (typed `CalendarProps`). `CalendarDayButton` is the button of a
day, for a calendar whose `components` give a day button of its own.

```tsx
<Calendar mode='single' selected={day} onSelect={setDay} captionLayout='dropdown' />
```

## Date field: `DateField`, `parseDayOrUndefined`, `clampDay`

![Date field](images/date-field.png)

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
