import { Fragment, useState } from 'react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import type { CommandGroupedProps, CommandProps } from '../../../src/ui/command';
import {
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
} from '../../../src/ui/command';
import { effectiveOpacity } from '../effective-opacity';

interface Entry {
  readonly id: string;
  readonly name: string;
  readonly disabled?: boolean;
  readonly shortcut?: string;
}

interface EntryGroup {
  readonly label: string;
  readonly items: readonly Entry[];
}

const GROUPS: readonly EntryGroup[] = [
  {
    label: 'Stocks',
    items: ['AAPL', 'AMZN', 'MSFT', 'NVDA'].map((symbol) => ({ id: symbol, name: symbol })),
  },
  {
    label: 'Pages',
    items: [{ id: 'settings', name: 'Settings', disabled: true, shortcut: '⌘S' }],
  },
];

// No background, as an item has while it is not highlighted.
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

interface SymbolsProps {
  readonly onRun?: (id: string) => void;
  readonly onValueChange?: CommandGroupedProps<EntryGroup>['onValueChange'];
}

function Symbols({ onRun, onValueChange }: SymbolsProps) {
  return (
    <Command
      items={GROUPS}
      itemToStringValue={(entry) => entry.name}
      onValueChange={onValueChange}
      className='w-48'
    >
      <CommandInput placeholder='Symbol' />
      <CommandEmpty>No such symbol</CommandEmpty>
      <CommandList>
        {(group: EntryGroup, index: number) => (
          <Fragment key={group.label}>
            {index > 0 && <CommandSeparator />}
            <CommandGroup items={group.items}>
              <CommandGroupLabel>{group.label}</CommandGroupLabel>
              <CommandCollection>
                {(entry: Entry) => (
                  <CommandItem
                    key={entry.id}
                    value={entry}
                    disabled={entry.disabled}
                    onClick={() => {
                      onRun?.(entry.id);
                    }}
                  >
                    {entry.name}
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
  );
}

const TICKERS = ['AAPL', 'AMZN', 'MSFT', 'NVDA'] as const;

type TickersProps = Pick<
  CommandProps<string>,
  'items' | 'value' | 'defaultValue' | 'onValueChange' | 'filter'
>;

// A flat command of tickers, with the props that decide which match.
function Tickers(props: TickersProps) {
  return (
    <Command {...props}>
      <CommandInput placeholder='Symbol' />
      <CommandList>
        {(ticker: string) => (
          <CommandItem key={ticker} value={ticker}>
            {ticker}
          </CommandItem>
        )}
      </CommandList>
    </Command>
  );
}

const PAGES = ['Settings', 'Watch list'] as const;

interface PaletteProps {
  readonly onRun?: (page: string) => void;
}

// A command in a dialog that is open until it closes itself.
function Palette({ onRun }: PaletteProps) {
  const [open, setOpen] = useState(true);
  return (
    <CommandDialog open={open} onOpenChange={setOpen} title='Go to'>
      <Command items={PAGES}>
        <CommandInput placeholder='Page' />
        <CommandList>
          {(page: string) => (
            <CommandItem
              key={page}
              value={page}
              onClick={() => {
                onRun?.(page);
              }}
            >
              {page}
            </CommandItem>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

function inputValue(element: Element): string {
  if (!(element instanceof HTMLInputElement)) {
    throw new Error('not an input');
  }
  return element.value;
}

describe('command', () => {
  describe('Command()', () => {
    it('shows its items, the first one highlighted', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByRole('listbox')).toBeVisible();
      const first = screen.getByRole('option', { name: 'AAPL' });
      await expect.element(first).toHaveAttribute('data-highlighted');
      await expect.element(first).not.toHaveStyle({ backgroundColor: TRANSPARENT });
      await expect
        .element(screen.getByPlaceholder('Symbol'))
        .toHaveAttribute('aria-activedescendant', first.element().id);
    });

    it('passes the typed text on to onValueChange', async () => {
      const onValueChange = vi.fn<(value: string) => void>();
      const screen = await render(<Symbols onValueChange={onValueChange} />);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'ms');
      expect(onValueChange.mock.lastCall?.[0]).toBe('ms');
    });

    it('leaves the typed text as it is after a pick', async () => {
      const onRun = vi.fn<(id: string) => void>();
      const onValueChange = vi.fn<(value: string) => void>();
      const screen = await render(<Symbols onRun={onRun} onValueChange={onValueChange} />);
      const input = screen.getByPlaceholder('Symbol');
      await userEvent.fill(input, 'a');
      onValueChange.mockClear();
      await screen.getByRole('option', { name: 'NVDA' }).click();
      expect(onRun).toHaveBeenCalledWith('NVDA');
      expect(inputValue(input.element())).toBe('a');
      await input.click();
      await userEvent.keyboard('{Enter}');
      expect(onRun).toHaveBeenCalledTimes(2);
      expect(inputValue(input.element())).toBe('a');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('shows the items that match the text of its value', async () => {
      const screen = await render(<Tickers items={TICKERS} value='ms' />);
      expect(inputValue(screen.getByPlaceholder('Symbol').element())).toBe('ms');
      await expect.element(screen.getByRole('option', { name: 'MSFT' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).not.toBeInTheDocument();
    });

    it('keeps its text when onValueChange cancels the change', async () => {
      const screen = await render(
        <Tickers
          items={TICKERS}
          defaultValue='a'
          onValueChange={(_value, eventDetails) => {
            eventDetails.cancel();
          }}
        />,
      );
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'ms');
      await expect.poll(() => inputValue(screen.getByPlaceholder('Symbol').element())).toBe('a');
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).toBeVisible();
    });

    it('starts with the text of its defaultValue', async () => {
      const screen = await render(<Tickers items={TICKERS} defaultValue='nv' />);
      expect(inputValue(screen.getByPlaceholder('Symbol').element())).toBe('nv');
      await expect.element(screen.getByRole('option', { name: 'NVDA' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).not.toBeInTheDocument();
    });

    it('matches items with its filter alone', async () => {
      const screen = await render(
        <Tickers
          items={TICKERS}
          filter={(ticker, query) =>
            ticker.startsWith(query.toUpperCase()) || (ticker === 'MSFT' && query === 'windows')
          }
        />,
      );
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'a');
      await expect.element(screen.getByRole('option', { name: 'AMZN' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'NVDA' })).not.toBeInTheDocument();
      // An item whose text doesn't hold the typed text shows when the filter
      // says so.
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'windows');
      await expect.element(screen.getByRole('option', { name: 'MSFT' })).toBeVisible();
    });

    it('matches a { value, label } item by its label', async () => {
      const screen = await render(
        <Command
          items={[
            { value: 'aapl', label: 'Apple' },
            { value: 'msft', label: 'Microsoft' },
          ]}
        >
          <CommandInput placeholder='Symbol' />
          <CommandList>
            {(item: { readonly value: string; readonly label: string }) => (
              <CommandItem key={item.value} value={item}>
                {item.label}
              </CommandItem>
            )}
          </CommandList>
        </Command>,
      );
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'soft');
      await expect.element(screen.getByRole('option', { name: 'Microsoft' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
    });

    describe('throws', () => {
      const TEXT_MESSAGE = `'items' must be strings or objects with a string 'label' when 'itemToStringValue' is left out`;
      interface InvalidExample {
        readonly description: string;
        readonly command: ReactElement;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'items that are not an array',
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          command: <Command items={'AAPL' as unknown as readonly string[]} />,
          message: `'items' must be an array, got "AAPL"`,
        },
        {
          description: 'items that mix groups and other entries',
          command: <Command items={[{ label: 'Stocks', items: ['AAPL'] }, 'MSFT']} />,
          message: `'items' must be all items or all groups with an 'items' array, got [{"label":"Stocks","items":["AAPL"]},"MSFT"]`,
        },
        {
          description: 'an item without a text, before anything is typed',
          command: <Command items={[{ id: 1 }]} />,
          message: `${TEXT_MESSAGE}, got {"id":1}`,
        },
        {
          description: 'an item of a group without a text',
          command: <Command items={[{ label: 'Stocks', items: ['AAPL', 5] }]} />,
          message: `${TEXT_MESSAGE}, got 5`,
        },
        {
          description: 'an item without a text, also with a filter that needs no text',
          command: <Command items={[{ id: 1 }]} filter={() => true} />,
          message: `${TEXT_MESSAGE}, got {"id":1}`,
        },
        {
          description: 'a value that is not a string',
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          command: <Command items={TICKERS} value={5 as unknown as string} />,
          message: `'value' must be a string, got 5`,
        },
        {
          description: 'a defaultValue that is not a string',
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          command: <Command items={TICKERS} defaultValue={5 as unknown as string} />,
          message: `'defaultValue' must be a string, got 5`,
        },
      ];
      for (const { description, command, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            await render(command);
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }
    });
  });

  describe('CommandInput()', () => {
    it('puts its input in the box of an input group', async () => {
      const screen = await render(<Symbols />);
      const box = screen.getByPlaceholder('Symbol').element().parentElement;
      expect(box?.dataset.slot).toBe('input-group');
    });

    it('filters the items by the text typed', async () => {
      const screen = await render(<Symbols />);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'ms');
      await expect.element(screen.getByRole('option', { name: 'MSFT' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).not.toBeInTheDocument();
      await expect
        .element(screen.getByRole('option', { name: 'MSFT' }))
        .toHaveAttribute('data-highlighted');
    });

    it('dims its input and its magnifier once while the command is disabled', async () => {
      const screen = await render(
        <div>
          <Command items={TICKERS}>
            <CommandInput placeholder='On' />
          </Command>
          <Command items={TICKERS} disabled>
            <CommandInput placeholder='Off' />
          </Command>
        </div>,
      );
      const magnifier = (placeholder: string) => {
        const icon = screen
          .getByPlaceholder(placeholder)
          .element()
          .parentElement?.querySelector('svg');
        if (icon === null || icon === undefined) {
          throw new Error('no magnifier beside the input');
        }
        return icon;
      };
      const on = effectiveOpacity(magnifier('On'));
      await expect.poll(() => effectiveOpacity(screen.getByPlaceholder('Off').element())).toBe(0.5);
      await expect.poll(() => effectiveOpacity(magnifier('Off'))).toBe(on / 2);
    });
  });

  describe('CommandList()', () => {
    it('renders a flat list of items', async () => {
      const screen = await render(
        <Command items={['AAPL', 'MSFT']}>
          <CommandInput placeholder='Symbol' />
          <CommandList>
            {(symbol: string) => (
              <CommandItem key={symbol} value={symbol}>
                {symbol}
              </CommandItem>
            )}
          </CommandList>
        </Command>,
      );
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).toBeVisible();
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'ms');
      await expect.element(screen.getByRole('option', { name: 'MSFT' })).toBeVisible();
      await expect.element(screen.getByRole('option', { name: 'AAPL' })).not.toBeInTheDocument();
    });
  });

  describe('CommandEmpty()', () => {
    it('shows while no item matches', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByText('No such symbol')).not.toBeInTheDocument();
      // It stays in the page while items match, with no height.
      const empty = screen.container.querySelector('[data-slot="command-empty"]');
      if (!(empty instanceof HTMLElement)) {
        throw new Error('no empty box');
      }
      expect(empty.getBoundingClientRect().height).toBe(0);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'zzz');
      await expect.element(screen.getByText('No such symbol')).toBeVisible();
    });
  });

  describe('CommandItem()', () => {
    it('is run with the arrow keys and Enter', async () => {
      const onRun = vi.fn<(id: string) => void>();
      const screen = await render(<Symbols onRun={onRun} />);
      await screen.getByPlaceholder('Symbol').click();
      await userEvent.keyboard('{ArrowDown}');
      const second = screen.getByRole('option', { name: 'AMZN' });
      await expect.element(second).toHaveAttribute('data-highlighted');
      // The highlighted item has the muted background, and the others none.
      await expect
        .element(screen.getByRole('option', { name: 'AAPL' }))
        .toHaveStyle({ backgroundColor: TRANSPARENT });
      await expect.element(second).not.toHaveStyle({ backgroundColor: TRANSPARENT });
      await userEvent.keyboard('{Enter}');
      expect(onRun).toHaveBeenCalledWith('AMZN');
    });

    it('is run with a click', async () => {
      const onRun = vi.fn<(id: string) => void>();
      const screen = await render(<Symbols onRun={onRun} />);
      await screen.getByRole('option', { name: 'NVDA' }).click();
      expect(onRun).toHaveBeenCalledWith('NVDA');
    });

    it('is not run while disabled', async () => {
      const onRun = vi.fn<(id: string) => void>();
      const screen = await render(<Symbols onRun={onRun} />);
      const disabled = screen.getByRole('option', { name: /Settings/ });
      await expect.element(disabled).toHaveAttribute('aria-disabled', 'true');
      await disabled.click({ force: true });
      expect(onRun).not.toHaveBeenCalled();
    });
  });

  describe('CommandGroup()', () => {
    it('holds the items of its group', async () => {
      const screen = await render(<Symbols />);
      const stocks = screen.getByRole('group', { name: 'Stocks' });
      await expect.element(stocks.getByRole('option', { name: 'MSFT' })).toBeVisible();
      await expect
        .element(stocks.getByRole('option', { name: /Settings/ }))
        .not.toBeInTheDocument();
    });

    it('shows only while some of its items match, with its label', async () => {
      const screen = await render(<Symbols />);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'set');
      await expect.element(screen.getByRole('group', { name: 'Pages' })).toBeVisible();
      await expect.element(screen.getByRole('group', { name: 'Stocks' })).not.toBeInTheDocument();
      await expect.element(screen.getByText('Stocks')).not.toBeInTheDocument();
    });
  });

  describe('CommandGroupLabel()', () => {
    it('shows over its group and names it', async () => {
      const screen = await render(<Symbols />);
      await expect.element(screen.getByText('Pages')).toBeVisible();
      await expect.element(screen.getByRole('group', { name: 'Pages' })).toBeInTheDocument();
    });
  });

  describe('CommandCollection()', () => {
    it('renders the items of its group that match the search', async () => {
      const screen = await render(<Symbols />);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'n');
      const stocks = screen.getByRole('group', { name: 'Stocks' });
      await expect.element(stocks.getByRole('option', { name: 'AMZN' })).toBeVisible();
      await expect.element(stocks.getByRole('option', { name: 'NVDA' })).toBeVisible();
      await expect.element(stocks.getByRole('option', { name: 'AAPL' })).not.toBeInTheDocument();
    });
  });

  describe('CommandSeparator()', () => {
    it('draws a line between the groups', async () => {
      const screen = await render(<Symbols />);
      const separator = screen.container.querySelector('[data-slot="command-separator"]');
      if (!(separator instanceof HTMLElement)) {
        throw new Error('no separator');
      }
      expect(separator.getBoundingClientRect().height).toBe(1);
      expect(getComputedStyle(separator).backgroundColor).not.toBe(TRANSPARENT);
    });

    it('is not drawn before the first group shown', async () => {
      const screen = await render(<Symbols />);
      await userEvent.fill(screen.getByPlaceholder('Symbol'), 'set');
      await expect.element(screen.getByRole('group', { name: 'Pages' })).toBeVisible();
      expect(screen.container.querySelector('[data-slot="command-separator"]')).toBeNull();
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
      const onRun = vi.fn<(page: string) => void>();
      const screen = await render(<Palette onRun={onRun} />);
      await expect.element(screen.getByRole('dialog', { name: 'Go to' })).toBeVisible();
      await expect.element(screen.getByPlaceholder('Page')).toHaveFocus();
      await userEvent.keyboard('watch{Enter}');
      expect(onRun).toHaveBeenCalledWith('Watch list');
    });

    it('closes on Escape in its input', async () => {
      // Base UI's docs don't say that the inline autocomplete lets Escape
      // reach the dialog, which this checks.
      const screen = await render(<Palette />);
      await expect.element(screen.getByPlaceholder('Page')).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
