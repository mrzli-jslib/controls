import { Temporal } from '@js-temporal/polyfill';
import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, screen } from 'storybook/test';

import preview from '../../.storybook/preview';
import { DateField, type DateFieldProps, parseDayOrUndefined } from '../../src';

const DAY = Temporal.PlainDate.from('2024-02-14');
const MIN = Temporal.PlainDate.from('2023-03-15');
const MAX = Temporal.PlainDate.from('2024-06-20');

const meta = preview.meta({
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
});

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

// The Playground's own args: the days as `YYYY-MM-DD` text, which the
// Controls panel edits, since it has no control for a Temporal day. They stand
// in for `value`, `min` and `max`, whose types the text cannot have.
interface PlaygroundArgs {
  readonly valueText: string;
  readonly minText: string;
  readonly maxText: string;
}

// The args that a page's change writes back: the day as text, and the text.
type PlaygroundWrite = Partial<PlaygroundArgs & Pick<DateFieldProps, 'text'>>;

// The args that a page's change writes back, its day as text.
function playgroundArgsOf(change: PageChange): PlaygroundWrite {
  const { value, text } = change;
  return {
    ...(value === undefined ? {} : { valueText: value.toString() }),
    ...(text === undefined ? {} : { text }),
  };
}

// The same page, keeping the day and the text in the args, which the Controls
// panel edits and every change writes back. A `valueText` that is no day, such
// as an empty one, is no day picked. Its days are text args of their own,
// since the `meta`'s `value`, `min` and `max` are days.
export const Playground = meta.type<{ args: PlaygroundArgs }>().story({
  // `value` is required, and `valueText` stands in for it, so it stays unset.
  args: {
    value: undefined,
    valueText: DAY.toString(),
    minText: MIN.toString(),
    maxText: MAX.toString(),
  },
  argTypes: {
    valueText: { control: 'text' },
    minText: { control: 'text' },
    maxText: { control: 'text' },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<PlaygroundWrite>();
    const min = parseDayOrUndefined(args.minText);
    const max = parseDayOrUndefined(args.maxText);
    if (min === undefined || max === undefined || Temporal.PlainDate.compare(min, max) > 0) {
      return <p>Set minText and maxText to days as YYYY-MM-DD, max not before min.</p>;
    }
    return (
      <DateField
        {...args}
        value={parseDayOrUndefined(args.valueText)}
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
});

export const PicksADayInTheCalendar = meta.story({
  args: { value: DAY },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pick a day in the calendar' }));
    await userEvent.click(await screen.findByRole('button', { name: /February 20th, 2024/ }));
    await expect(args.onPick).toHaveBeenCalledOnce();
    await expect(canvas.getByTitle('Go to a date')).toHaveValue('2024-02-20');
  },
});

// No day: the calendar opens on the last day, with none selected.
export const Empty = meta.story({ args: { value: undefined, text: '' } });

// A text that is no day, kept beside the day: the calendar opens on the day,
// and Esc puts the day's text back.
export const NotADay = meta.story({ args: { value: DAY, text: '2024-13-45' } });

export const PutsTheDayBackOnEscape = meta.story({
  args: { value: DAY },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByTitle('Go to a date');
    await userEvent.clear(input);
    await userEvent.type(input, '2024-0');
    await userEvent.keyboard('{Escape}');
    await expect(args.onCancel).toHaveBeenCalledOnce();
    await expect(input).toHaveValue('2024-02-14');
  },
});
