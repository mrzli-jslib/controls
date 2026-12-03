import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';

import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '../../src';

const meta: Meta<typeof Command> = {
  title: 'Basics/Command',
  component: Command,
};

export default meta;

type Story = StoryObj<typeof meta>;

const SYMBOLS = ['AAPL', 'AMZN', 'GOOG', 'META', 'MSFT', 'NVDA', 'SPY', 'TSLA'] as const;

// A searchable list: typing filters it, the arrows move the selected item.
export const Searchable: Story = {
  render: () => (
    <Command className='w-48 border border-border'>
      <CommandInput placeholder='Symbol' />
      <CommandList>
        <CommandEmpty>No such stock</CommandEmpty>
        {SYMBOLS.map((symbol) => (
          <CommandItem key={symbol} value={symbol}>
            {symbol}
          </CommandItem>
        ))}
      </CommandList>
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
    <Command className='w-48 border border-border'>
      <CommandInput placeholder='Symbol' defaultValue='zzz' />
      <CommandList>
        <CommandEmpty>No such stock</CommandEmpty>
        {SYMBOLS.map((symbol) => (
          <CommandItem key={symbol} value={symbol}>
            {symbol}
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  ),
};

// Groups with a line between them, a checked item, a disabled one, and a
// shortcut.
export const GroupsAndStates: Story = {
  render: () => (
    <Command className='w-56 border border-border' defaultValue='msft'>
      <CommandList>
        <CommandGroup heading='Large'>
          <CommandItem value='aapl'>AAPL</CommandItem>
          <CommandItem value='msft' data-checked='true'>
            MSFT
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='Others'>
          <CommandItem value='spy'>SPY</CommandItem>
          <CommandItem value='tsla' disabled>
            TSLA (disabled)
          </CommandItem>
          <CommandItem value='settings'>
            Settings
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
};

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
        <Command>
          <CommandInput placeholder='Page' />
          <CommandList>
            <CommandEmpty>No such page</CommandEmpty>
            <CommandItem>Settings</CommandItem>
            <CommandItem>Watch list</CommandItem>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

// A command in a dialog, such as a command palette.
export const InADialog: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <Palette />,
};
