# Buttons and toggles

Buttons, groups of buttons, and toggles. Back to the [README](../../README.md).

## Button: `Button`, `buttonVariants`, `BUTTON_VARIANTS`, `BUTTON_SIZES`

![Button](images/button.png)

`Button` is Base UI's button in a look, `variant`, one of `BUTTON_VARIANTS`
(`'default'`, `'outline'`, `'secondary'`, `'ghost'`, `'destructive'` and
`'link'`), and a size, `size`, one of `BUTTON_SIZES` (`'default'`, `'xs'`,
`'sm'`, `'lg'`, and the squares `'icon'`, `'icon-xs'`, `'icon-sm'` and
`'icon-lg'`). It is no submit button unless its `type` says so. Its types are
`ButtonProps`, `ButtonVariant` and `ButtonSize`. `buttonVariants` gives the
classes of a look and size, such as for a link that looks like a button, and
throws for a look or size that is none of the lists'; its options are
`ButtonVariantsOptions`.

While pressed, a button moves its content 1px down and keeps its box, so it
never shifts the layout around it. Its vertical padding is the CSS variable
`--button-py`, 1px unless a class sets it, such as `[--button-py:8px]`, and
pressed it is 1px more above and 1px less below. A value below 1px moves the
content only by that value, and 0 not at all. Set the vertical padding through
`--button-py`, not with `py-*` or `p-*`: such a class replaces the padding at
rest but not while pressed, so a button with an automatic height would change
its height while pressed. On a button with a fixed height, such as `p-0` on a
square one, such a class is fine.

```tsx
<Button variant='outline' size='sm' onClick={save}>Save</Button>
<Button className='h-auto [--button-py:8px]'>A taller button</Button>
<a href='/help' className={buttonVariants({ variant: 'link' })}>Help</a>
```

## Button group: `ButtonGroup`, `ButtonGroupText`, `ButtonGroupSeparator`, `BUTTON_GROUP_ORIENTATIONS`

![Button group](images/button-group.png)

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

## Toggle: `Toggle`, `toggleVariants`, `TOGGLE_VARIANTS`, `TOGGLE_SIZES`

![Toggle](images/toggle.png)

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

## Toggle group: `ToggleGroup`, `ToggleGroupItem`

![Toggle group](images/toggle-group.png)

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

## `IconButton` and `ICON_BUTTON_SIZES`

![IconButton and ICON_BUTTON_SIZES](images/icon-button.png)

A square, outlined `Button` that shows only an icon. Its `title` says what it
does, as its tooltip and its accessible name, unless `label` gives a shorter
name. `danger` shows it in the destructive color under the pointer. Its size is
one of `ICON_BUTTON_SIZES` (`'icon'`, `'icon-xs'`, `'icon-sm'` and
`'icon-lg'`, typed `IconButtonSize`). Its props are `IconButtonProps`.

```tsx
<IconButton title='Delete the list' icon={<Trash2 />} danger onClick={remove} />
```

## `TextButton`

![TextButton](images/text-button.png)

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
