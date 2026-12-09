import { Temporal } from '@js-temporal/polyfill';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, screen } from 'storybook/test';

import { DateField, type DateFieldProps, parseDayOrUndefined } from '../../src';

const DAY = Temporal.PlainDate.from('2024-02-14');
const MIN = Temporal.PlainDate.from('2023-03-15');
const MAX = Temporal.PlainDate.from('2024-06-20');

const meta: Meta<typeof DateField> = {
  title: 'Inputs/Date field',
  component: DateField,
  args: {
    text: DAY.toString(),
    min: MIN,
    max: MAX,
    title: 'Go to a date',
    onTextChange: fn(),
    onCommit: fn(),
    onCancel: fn(),
    onPick: fn(),
  },
  // The Controls panel has no control for a Temporal day.
  argTypes: {
    value: { control: false },
    min: { control: false },
    max: { control: false },
  },
  render: (args) => <Typing {...args} />,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The day and the text as a page keeps them.
interface Page {
  readonly value: Temporal.PlainDate | undefined;
  readonly text: string;
}

// A change to a page: each field it has replaces the page's, and a day it
// sets is always a day.
interface PageChange {
  readonly value?: Temporal.PlainDate;
  readonly text?: string;
}

// What a page changes when the field commits its text: a day sets the day,
// and other text is kept beside it, so nothing changes.
function pageOnCommit(text: string): PageChange {
  const day = parseDayOrUndefined(text.trim());
  return day === undefined ? {} : { value: day };
}

// What a page changes when a day is picked in the calendar: the day and its
// text.
function pageOnPick(day: Temporal.PlainDate): PageChange {
  return { value: day, text: day.toString() };
}

// The day and the text kept as a page keeps them: typing changes the text, a
// commit or a pick changes them as `pageOnCommit` and `pageOnPick` say, and
// Esc puts the day's text back through `onTextChange`, so the page does
// nothing for it. It keeps them in React state, which the stories with a
// `play` need, as Vitest does not write Storybook's args back.
function Typing(args: DateFieldProps) {
  const [page, setPage] = useState<Page>({ value: args.value, text: args.text });
  return (
    <DateField
      {...args}
      value={page.value}
      text={page.text}
      onTextChange={(text) => {
        setPage((current) => ({ ...current, text }));
        args.onTextChange(text);
      }}
      onCommit={() => {
        setPage((current) => ({ ...current, ...pageOnCommit(current.text) }));
        args.onCommit();
      }}
      onPick={(day) => {
        setPage((current) => ({ ...current, ...pageOnPick(day) }));
        args.onPick(day);
      }}
    />
  );
}

// The Playground's args: the days as `YYYY-MM-DD` text, which the Controls
// panel edits, since it has no control for a Temporal day.
interface PlaygroundArgs extends Omit<DateFieldProps, 'value' | 'min' | 'max'> {
  readonly value: string;
  readonly min: string;
  readonly max: string;
}

// The args that a page's change writes back, its day as text.
function playgroundArgsOf(change: PageChange): Partial<PlaygroundArgs> {
  const { value, text } = change;
  return {
    ...(value === undefined ? {} : { value: value.toString() }),
    ...(text === undefined ? {} : { text }),
  };
}

// The same page, keeping the day and the text in the args, which the Controls
// panel edits and every change writes back. A `value` that is no day, such as
// an empty one, is no day picked. Its args are its own type, not
// `typeof meta`, because its days are text.
export const Playground: StoryObj<PlaygroundArgs> = {
  args: { value: DAY.toString(), min: MIN.toString(), max: MAX.toString() },
  argTypes: {
    value: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    const min = parseDayOrUndefined(args.min);
    const max = parseDayOrUndefined(args.max);
    if (min === undefined || max === undefined || Temporal.PlainDate.compare(min, max) > 0) {
      return <p>Set min and max to days as YYYY-MM-DD, max not before min.</p>;
    }
    return (
      <DateField
        {...args}
        value={parseDayOrUndefined(args.value)}
        min={min}
        max={max}
        onTextChange={(text) => {
          updateArgs({ text });
          args.onTextChange(text);
        }}
        onCommit={() => {
          updateArgs(playgroundArgsOf(pageOnCommit(args.text)));
          args.onCommit();
        }}
        onPick={(day) => {
          updateArgs(playgroundArgsOf(pageOnPick(day)));
          args.onPick(day);
        }}
      />
    );
  },
};

export const PicksADayInTheCalendar: Story = {
  args: { value: DAY },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pick a day in the calendar' }));
    await userEvent.click(await screen.findByRole('button', { name: /February 20th, 2024/ }));
    await expect(args.onPick).toHaveBeenCalledOnce();
    await expect(canvas.getByTitle('Go to a date')).toHaveValue('2024-02-20');
  },
};

// No day: the calendar opens on the last day, with none selected.
export const Empty: Story = { args: { value: undefined, text: '' } };

// A text that is no day, kept beside the day: the calendar opens on the day,
// and Esc puts the day's text back.
export const NotADay: Story = { args: { value: DAY, text: '2024-13-45' } };

export const PutsTheDayBackOnEscape: Story = {
  args: { value: DAY },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByTitle('Go to a date');
    await userEvent.clear(input);
    await userEvent.type(input, '2024-0');
    await userEvent.keyboard('{Escape}');
    await expect(args.onCancel).toHaveBeenCalledOnce();
    await expect(input).toHaveValue('2024-02-14');
  },
};
