import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment, useState } from 'react';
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

const SYMBOLS = ['AAPL', 'AMZN', 'GOOG', 'META', 'MSFT', 'NVDA', 'SPY', 'TSLA'] as const;

function SymbolList() {
  return (
    <CommandList>
      {(symbol: string) => (
        <CommandItem key={symbol} value={symbol}>
          {symbol}
        </CommandItem>
      )}
    </CommandList>
  );
}

// A searchable list: typing filters it, the arrows move the highlighted item.
export const Searchable: Story = {
  render: () => (
    <Command items={SYMBOLS} className='w-48 border border-border'>
      <CommandInput placeholder='Symbol' />
      <CommandEmpty>No such stock</CommandEmpty>
      <SymbolList />
    </Command>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Symbol'), 'ms');
    await expect(canvas.getByRole('option', { name: 'MSFT' })).toBeVisible();
    await expect(canvas.queryByRole('option', { name: 'AAPL' })).toBeNull();
  },
};

export const Empty: Story = {
  render: () => (
    <Command items={SYMBOLS} defaultValue='zzz' className='w-48 border border-border'>
      <CommandInput placeholder='Symbol' />
      <CommandEmpty>No such stock</CommandEmpty>
      <SymbolList />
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
    label: 'Large',
    items: [
      { value: 'aapl', label: 'AAPL' },
      { value: 'msft', label: 'MSFT', checked: true },
    ],
  },
  {
    label: 'Others',
    items: [
      { value: 'spy', label: 'SPY' },
      { value: 'tsla', label: 'TSLA (disabled)', disabled: true },
      { value: 'settings', label: 'Settings', shortcut: '⌘S' },
    ],
  },
];

// Groups with a line between them, a checked item, a disabled one, and a
// shortcut.
export const GroupsAndStates: Story = {
  render: () => (
    <Command items={GROUPS} className='w-56 border border-border'>
      <CommandInput placeholder='Symbol' />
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

const PAGES = ['Settings', 'Watch list'] as const;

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
