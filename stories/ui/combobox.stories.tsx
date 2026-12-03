import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment, useRef } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
} from '../../src';

const meta: Meta<typeof Combobox> = {
  title: 'Basics/Combobox',
  component: Combobox,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

const TICKERS = ['AAPL', 'AMZN', 'GOOG', 'META', 'MSFT', 'NVDA', 'SPY', 'TSLA'] as const;

function TickerList() {
  return (
    <ComboboxList>
      {(ticker: string) => (
        <ComboboxItem key={ticker} value={ticker}>
          {ticker}
        </ComboboxItem>
      )}
    </ComboboxList>
  );
}

// A field that offers the tickers: typing filters them, a click or Enter on
// the highlighted one picks it, and the button at its end opens the list.
export const Basic: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={TICKERS}>
        <ComboboxInput placeholder='Symbol' className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No such stock</ComboboxEmpty>
          <TickerList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByPlaceholderText('Symbol'), 'ms');
    await expect(await screen.findByRole('option', { name: 'MSFT' })).toBeVisible();
    await expect(screen.queryByRole('option', { name: 'AAPL' })).toBeNull();
  },
};

// A picked ticker, with a button that clears it in place of the trigger.
export const WithClear: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={TICKERS} defaultValue='NVDA'>
        <ComboboxInput placeholder='Symbol' showClear className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No such stock</ComboboxEmpty>
          <TickerList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

// Open on typed text that matches no ticker.
export const Empty: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={TICKERS} defaultOpen defaultInputValue='zzz'>
        <ComboboxInput placeholder='Symbol' className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No such stock</ComboboxEmpty>
          <TickerList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

interface Entry {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface EntryGroup {
  readonly label: string;
  readonly items: readonly Entry[];
}

const GROUPS: readonly EntryGroup[] = [
  {
    label: 'Stocks',
    items: [
      { value: 'aapl', label: 'AAPL' },
      { value: 'msft', label: 'MSFT' },
      { value: 'nvda', label: 'NVDA' },
    ],
  },
  {
    label: 'Funds',
    items: [
      { value: 'spy', label: 'SPY' },
      { value: 'qqq', label: 'QQQ (disabled)', disabled: true },
    ],
  },
];

// Groups with a line between them, a picked item and a disabled one.
export const Groups: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={GROUPS} defaultValue={GROUPS[0]?.items[1]} defaultOpen>
        <ComboboxInput placeholder='Symbol' className='w-48' />
        <ComboboxContent>
          <ComboboxEmpty>No such stock</ComboboxEmpty>
          <ComboboxList>
            {(group: EntryGroup, index: number) => (
              <Fragment key={group.label}>
                {index > 0 && <ComboboxSeparator />}
                <ComboboxGroup items={group.items}>
                  <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>
                  <ComboboxCollection>
                    {(entry: Entry) => (
                      <ComboboxItem key={entry.value} value={entry} disabled={entry.disabled}>
                        {entry.label}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxGroup>
              </Fragment>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
};

// A button that shows the picked ticker and opens a popup with the field.
export const FieldInPopup: Story = {
  render: () => (
    <div className='m-4'>
      <Combobox items={TICKERS}>
        <ComboboxTrigger
          aria-label='Stock'
          render={<Button variant='outline' className='w-32 justify-between' />}
        >
          <ComboboxValue placeholder='Pick a stock' />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput placeholder='Symbol' showTrigger={false} />
          <ComboboxEmpty>No such stock</ComboboxEmpty>
          <TickerList />
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Stock' });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'TSLA' }));
    await waitFor(async () => {
      await expect(trigger).toHaveTextContent('TSLA');
    });
  },
};

function WatchList() {
  const anchor = useRef<HTMLDivElement>(null);
  return (
    <Combobox items={TICKERS} multiple defaultValue={['AAPL', 'MSFT']}>
      <ComboboxChips ref={anchor} className='w-64'>
        <ComboboxValue>
          {(values: readonly string[]) => (
            <>
              {values.map((value) => (
                <ComboboxChip key={value} removeLabel={`Remove ${value}`}>
                  {value}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder='Add a stock' />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No such stock</ComboboxEmpty>
        <TickerList />
      </ComboboxContent>
    </Combobox>
  );
}

// Several tickers picked, each a chip, with the popup below the whole box.
export const Multiple: Story = {
  render: () => (
    <div className='m-4'>
      <WatchList />
    </div>
  ),
};
