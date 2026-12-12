# Menus and commands

Menus, the command palette, and the combobox. Back to the [README](../../README.md).

## Command: `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandGroupLabel`, `CommandCollection`, `CommandItem`, `CommandShortcut`, `CommandSeparator`, `CommandDialog`

![Command](images/command.png)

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

## Combobox: `Combobox`, `ComboboxInput`, `ComboboxContent`, `ComboboxList`, `ComboboxItem`, `ComboboxEmpty`, `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxCollection`, `ComboboxSeparator`, `ComboboxTrigger`, `ComboboxValue`, `ComboboxChips`, `ComboboxChipList`, `ComboboxChip`, `ComboboxChipsInput`

![Combobox](images/combobox.png)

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

## Dropdown menu: `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`, `DropdownMenuPortal`, `MENU_ITEM_VARIANTS`

![Dropdown menu](images/dropdown-menu.png)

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

## Context menu: `ContextMenu`, `ContextMenuTrigger`, `ContextMenuContent`, `ContextMenuItem`, `ContextMenuCheckboxItem`, `ContextMenuRadioGroup`, `ContextMenuRadioItem`, `ContextMenuGroup`, `ContextMenuLabel`, `ContextMenuSeparator`, `ContextMenuShortcut`, `ContextMenuSub`, `ContextMenuSubTrigger`, `ContextMenuSubContent`, `ContextMenuPortal`

![Context menu](images/context-menu.png)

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

## Menubar: `Menubar`, `MenubarMenu`, `MenubarTrigger`, `MenubarContent`, `MenubarItem`, `MenubarCheckboxItem`, `MenubarRadioGroup`, `MenubarRadioItem`, `MenubarGroup`, `MenubarLabel`, `MenubarSeparator`, `MenubarShortcut`, `MenubarSub`, `MenubarSubTrigger`, `MenubarSubContent`, `MenubarPortal`

![Menubar](images/menubar.png)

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
