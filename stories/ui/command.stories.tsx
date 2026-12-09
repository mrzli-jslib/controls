import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect } from 'storybook/test';

import {
  Button,
  Command,
  CommandCollection,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '../../src';

const meta: Meta<typeof Command> = {
  title: 'Menus and navigation/Command',
  component: Command,
};

export default meta;

type Story = StoryObj<typeof meta>;

const FRUITS = ['Apple', 'Apricot', 'Grape', 'Melon', 'Cherry', 'Banana', 'Plum', 'Lemon'] as const;

function FruitList() {
  return (
    <CommandList>
      {(fruit: string) => (
        <CommandItem key={fruit} value={fruit}>
          {fruit}
        </CommandItem>
      )}
    </CommandList>
  );
}

// The command as on a page. The typed text is an arg, which every change of it
// writes back.
export const Playground: Story = {
  args: { items: FRUITS, value: '' },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Command
        className='w-48 border border-border'
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      >
        <CommandInput placeholder='Fruit' />
        <CommandEmpty>No such fruit</CommandEmpty>
        <FruitList />
      </Command>
    );
  },
};

// Typing filters the list, which keeps the items that match.
export const FiltersTheListWhenTyped: Story = {
  render: () => (
    <Command items={FRUITS} className='w-48 border border-border'>
      <CommandInput placeholder='Fruit' />
      <CommandEmpty>No such fruit</CommandEmpty>
      <FruitList />
    </Command>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Fruit'), 'ch');
    await expect(canvas.getByRole('option', { name: 'Cherry' })).toBeVisible();
    await expect(canvas.queryByRole('option', { name: 'Apple' })).toBeNull();
  },
};

export const Empty: Story = {
  render: () => (
    <Command items={FRUITS} defaultValue='zzz' className='w-48 border border-border'>
      <CommandInput placeholder='Fruit' />
      <CommandEmpty>No such fruit</CommandEmpty>
      <FruitList />
    </Command>
  ),
};

interface Entry {
  readonly value: string;
  readonly label: string;
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly shortcut?: string;
}

interface EntryGroup {
  readonly label: string;
  readonly items: readonly Entry[];
}

const GROUPS: readonly EntryGroup[] = [
  {
    label: 'Fruits',
    items: [
      { value: 'apple', label: 'Apple' },
      { value: 'cherry', label: 'Cherry', checked: true },
    ],
  },
  {
    label: 'Others',
    items: [
      { value: 'plum', label: 'Plum' },
      { value: 'lemon', label: 'Lemon (disabled)', disabled: true },
      { value: 'settings', label: 'Settings', shortcut: '⌘S' },
    ],
  },
];

// Groups with a line between them, a checked item, a disabled one, and a
// shortcut.
export const GroupsAndStates: Story = {
  render: () => (
    <Command items={GROUPS} className='w-56 border border-border'>
      <CommandInput placeholder='Fruit' />
      <CommandList>
        {(group: EntryGroup, index: number) => (
          <Fragment key={group.label}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup items={group.items}>
              <CommandGroupLabel>{group.label}</CommandGroupLabel>
              <CommandCollection>
                {(entry: Entry) => (
                  <CommandItem
                    key={entry.value}
                    value={entry}
                    disabled={entry.disabled}
                    data-checked={entry.checked === true}
                  >
                    {entry.label}
                    {entry.shortcut !== undefined && (
                      <CommandShortcut>{entry.shortcut}</CommandShortcut>
                    )}
                  </CommandItem>
                )}
              </CommandCollection>
            </CommandGroup>
          </Fragment>
        )}
      </CommandList>
    </Command>
  ),
};

const PAGES = ['Settings', 'Favorites'] as const;

function Palette() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button
        variant='outline'
        onClick={() => {
          setOpen(true);
        }}
      >
        Go to
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title='Go to'>
        <Command items={PAGES}>
          <CommandInput placeholder='Page' />
          <CommandEmpty>No such page</CommandEmpty>
          <CommandList>
            {(page: string) => (
              <CommandItem
                key={page}
                value={page}
                onClick={() => {
                  setOpen(false);
                }}
              >
                {page}
              </CommandItem>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

// A command in a dialog, such as a command palette. Running an item closes it.
export const InADialog: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <Palette />,
};
