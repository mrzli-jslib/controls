import { Temporal } from '@js-temporal/polyfill';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen } from 'storybook/test';

import { DateField, type DateFieldProps } from '../../src';

const meta: Meta<typeof DateField> = {
  title: 'Inputs/Date field',
  component: DateField,
  args: {
    text: '2024-02-14',
    min: Temporal.PlainDate.from('2023-03-15'),
    max: Temporal.PlainDate.from('2024-06-20'),
    title: 'Go to a date',
    onTextChange: fn(),
    onCommit: fn(),
    onCancel: fn(),
    onPick: fn(),
  },
  render: (args) => <Typing {...args} />,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The text kept as a page keeps it: typing changes it, a day picked in the
// calendar sets it, and Esc brings back the start.
function Typing(args: DateFieldProps) {
  const [text, setText] = useState(args.text);
  return (
    <DateField
      {...args}
      text={text}
      onTextChange={(next) => {
        setText(next);
        args.onTextChange(next);
      }}
      onCancel={() => {
        setText(args.text);
        args.onCancel();
      }}
      onPick={(day) => {
        setText(day.toString());
        args.onPick(day);
      }}
    />
  );
}

export const Default: Story = {};

export const PicksADayInTheCalendar: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Pick a day in the calendar' }));
    await userEvent.click(await screen.findByRole('button', { name: /February 20th, 2024/ }));
    await expect(args.onPick).toHaveBeenCalledOnce();
    await expect(canvas.getByTitle('Go to a date')).toHaveValue('2024-02-20');
  },
};

export const Empty: Story = { args: { text: '' } };

// A text that is no day: the calendar opens on the last day, with none
// selected.
export const NotADay: Story = { args: { text: '2024-13-45' } };
