import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '../../../src/ui/command';

const SYMBOLS = ['AAPL', 'AMZN', 'MSFT', 'NVDA'] as const;

interface SymbolsProps {
  readonly onSelect?: (value: string) => void;
}

function Symbols({ onSelect }: SymbolsProps) {
  return (
    <Command className='w-48'>
      <CommandInput placeholder='Symbol' />
      <CommandList>
        <CommandEmpty>No such symbol</CommandEmpty>
        <CommandGroup heading='Stocks'>
          {SYMBOLS.map((symbol) => (
            <CommandItem key={symbol} value={symbol} onSelect={onSelect}>
              {symbol}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='Pages'>
          <CommandItem value='Settings' disabled>
            Settings
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

describe('command', () => {
  describe('Command() and CommandInput()', () => {
    it('filters its items by the text typed', async () => {
      const screen = await render(<Symbols />);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'ms');
      await expect.element(screen.getByRole('option', { name: 'MSFT' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).not.toBeInTheDocument();
    });
  });

  describe('CommandEmpty()', () => {
    it('shows while no item matches', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByText('No such symbol')).not.toBeInTheDocument();
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'zzz');
      await expect.element(screen.getByText('No such symbol')).toBeVisible();
    });
  });

  describe('CommandItem()', () => {
    it('is chosen with the arrow keys and Enter', async () => {
      const onSelect = vi.fn<(value: string) => void>();
      const screen = await render(<Symbols onSelect={onSelect} />);
      await screen.getByPlaceholder('Symbol').click();
      await expect
        .element(screen.getByRole('option', { name: 'AAPL' }))
        .toHaveAttribute('aria-selected', 'true');
      await userEvent.keyboard('{ArrowDown}');
      const second = screen.getByRole('option', { name: 'AMZN' });
      await expect.element(second).toHaveAttribute('aria-selected', 'true');
      // The selected item has the muted background, and the others none.
      await expect
        .element(screen.getByRole('option', { name: 'AAPL' }))
        .toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
      await expect.element(second).not.toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
      await userEvent.keyboard('{Enter}');
      expect(onSelect).toHaveBeenCalledWith('AMZN');
    });

    it('is chosen with a click', async () => {
      const onSelect = vi.fn<(value: string) => void>();
      const screen = await render(<Symbols onSelect={onSelect} />);
      await screen.getByRole('option', { name: 'NVDA' }).click();
      expect(onSelect).toHaveBeenCalledWith('NVDA');
    });

    it('is not chosen while disabled', async () => {
      const screen = await render(<Symbols />);
      await expect
        .element(screen.getByRole('option', { name: /Settings/ }))
        .toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('CommandGroup()', () => {
    it('shows its heading over its items', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByText('Stocks')).toBeVisible();
      await expect.element(screen.getByRole('group', { name: 'Stocks' })).toBeInTheDocument();
    });
  });

  describe('CommandSeparator()', () => {
    it('separates the groups', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByRole('separator')).toBeInTheDocument();
    });
  });

  describe('CommandShortcut()', () => {
    it('shows its keys in its item', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByText('⌘S')).toBeVisible();
    });
  });

  describe('CommandDialog()', () => {
    it('shows a command in a dialog, named by its title', async () => {
      const screen = await render(
        <CommandDialog open title='Go to'>
          <Command>
            <CommandInput placeholder='Page' />
            <CommandList>
              <CommandItem>Settings</CommandItem>
            </CommandList>
          </Command>
        </CommandDialog>,
      );
      await expect.element(screen.getByRole('dialog', { name: 'Go to' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'Settings' })).toBeVisible();
    });
  });
});
