import { Temporal } from '@js-temporal/polyfill';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, screen } from 'storybook/test';

import { DateField, type DateFieldProps, parseDayOrUndefined } from '../../src';

const DAY = Temporal.PlainDate.from('2024-02-14');

const meta: Meta<typeof DateField> = {
  title: 'Inputs/Date field',
  component: DateField,
  args: {
    text: DAY.toString(),
    min: Temporal.PlainDate.from('2023-03-15'),
    max: Temporal.PlainDate.from('2024-06-20'),
    title: 'Go to a date',
    onTextChange: fn(),
    onCommit: fn(),
    onCancel: fn(),
    onPick: fn(),
  },
  argTypes: {
    value: { control: false },
    min: { control: false },
    max: { control: false },
  },
  render: (args) => <Typing {...args} />,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The day and the text kept as a page keeps them: typing changes the text, a
// commit of a day or a day picked in the calendar sets the day, a commit of
// other text keeps that text, and Esc puts the day's text back through
// `onTextChange`, so the page does nothing for it. It keeps them in React
// state, which the stories with a `play` need, as Vitest does not write
// Storybook's args back.
function Typing(args: DateFieldProps) {
  const [value, setValue] = useState(args.value);
  const [text, setText] = useState(args.text);
  return (
    <DateField
      {...args}
      value={value}
      text={text}
      onTextChange={(next) => {
        setText(next);
        args.onTextChange(next);
      }}
      onCommit={() => {
        const day = parseDayOrUndefined(text.trim());
        if (day !== undefined) {
          setValue(day);
        }
        args.onCommit();
      }}
      onPick={(day) => {
        setValue(day);
        setText(day.toString());
        args.onPick(day);
      }}
    />
  );
}

// The same page, keeping the day and the text in the args, which the Controls
// panel edits and every change writes back.
export const Playground: Story = {
  args: { value: DAY },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <DateField
        {...args}
        onTextChange={(next) => {
          updateArgs({ text: next });
          args.onTextChange(next);
        }}
        onCommit={() => {
          const day = parseDayOrUndefined(args.text.trim());
          if (day !== undefined) {
            updateArgs({ value: day });
          }
          args.onCommit();
        }}
        onPick={(day) => {
          updateArgs({ value: day, text: day.toString() });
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
