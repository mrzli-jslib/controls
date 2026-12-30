// The calendar is react-day-picker's, which takes and gives its days only as
// Dates, so its stories use Date.
/* oxlint-disable no-restricted-globals, typescript/no-restricted-types */

import { type ReactElement, useState } from 'react';
import type { DateRange, DayButtonProps } from 'react-day-picker';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Calendar, CalendarDayButton } from '../../src';
import { useWriteBack } from '../playground';

const FEBRUARY_2024 = new Date(2024, 1, 1);

// The calendar's props are a union, one member for each selection mode, which
// Storybook's args cannot take, so the stories render it themselves.
const meta = preview.meta({
  title: 'Inputs/Calendar',
  component: Calendar,
});

function SinglePick() {
  const [day, setDay] = useState<Date | undefined>(new Date(2024, 1, 14));
  return <Calendar mode='single' defaultMonth={FEBRUARY_2024} selected={day} onSelect={setDay} />;
}

interface PlaygroundArgs {
  // A timestamp in milliseconds, as Storybook's `date` control writes it.
  readonly selected: number | undefined;
  readonly captionLayout: 'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years';
  readonly showWeekNumber: boolean;
  readonly showOutsideDays: boolean;
  readonly fixedWeeks: boolean;
  readonly buttonVariant: 'ghost' | 'outline';
}

// A calendar of single days, as on a page: the selected day is the `selected`
// arg, which the Controls panel edits and a click writes back.
// Its args are its own type, not `typeof meta`, because the calendar's props
// are a union that the untyped meta cannot give.
export const Playground = meta.type<{ args: PlaygroundArgs }>().story({
  args: {
    selected: new Date(2024, 1, 14).getTime(),
    captionLayout: 'label',
    showWeekNumber: false,
    showOutsideDays: true,
    fixedWeeks: false,
    buttonVariant: 'ghost',
  },
  // Storybook's props reading cannot follow the union, so the settings are
  // declared here.
  argTypes: {
    selected: { control: 'date', description: 'The selected day, as a timestamp.' },
    captionLayout: {
      control: 'select',
      options: ['label', 'dropdown', 'dropdown-months', 'dropdown-years'],
      description: 'The caption: the month as a label, or dropdowns of the months and years.',
      table: { defaultValue: { summary: "'label'" } },
    },
    showWeekNumber: { control: 'boolean', description: 'Whether the weeks are numbered.' },
    showOutsideDays: {
      control: 'boolean',
      description: 'Whether the days of the months before and after are shown.',
      table: { defaultValue: { summary: 'true' } },
    },
    fixedWeeks: {
      control: 'boolean',
      description: 'Whether every month shows six weeks, however many it needs.',
    },
  },
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return (
      <Calendar
        mode='single'
        defaultMonth={FEBRUARY_2024}
        captionLayout={args.captionLayout}
        showWeekNumber={args.showWeekNumber}
        showOutsideDays={args.showOutsideDays}
        fixedWeeks={args.fixedWeeks}
        buttonVariant={args.buttonVariant}
        startMonth={new Date(2023, 2, 1)}
        endMonth={new Date(2024, 5, 1)}
        selected={args.selected === undefined ? undefined : new Date(args.selected)}
        onSelect={writeBack('selected', { toArg: (selected) => selected?.getTime() })}
      />
    );
  },
});

// A day picked stays selected.
export const PickedDayStaysSelected = meta.story({
  render: () => <SinglePick />,
  play: async ({ canvas, userEvent }) => {
    const day = canvas.getByRole('button', { name: /February 20th, 2024/ });
    await userEvent.click(day);
    await expect(day).toHaveAttribute('data-selected-single', 'true');
  },
});

function RangePick() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2024, 1, 12),
    to: new Date(2024, 1, 16),
  });
  return (
    <Calendar mode='range' defaultMonth={FEBRUARY_2024} selected={range} onSelect={setRange} />
  );
}

// A range of days, its ends filled and its middle muted.
export const Range = meta.story({ render: () => <RangePick /> });

// The months and years in dropdowns, between the first and last month.
export const Dropdowns = meta.story({
  render: () => (
    <Calendar
      mode='single'
      captionLayout='dropdown'
      defaultMonth={FEBRUARY_2024}
      startMonth={new Date(2023, 2, 1)}
      endMonth={new Date(2024, 5, 1)}
    />
  ),
});

// Only the days between the first and the last are offered, the others disabled.
export const DisabledDays = meta.story({
  render: () => (
    <Calendar
      mode='single'
      defaultMonth={FEBRUARY_2024}
      disabled={[{ before: new Date(2024, 1, 10) }, { after: new Date(2024, 1, 20) }]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /February 9th, 2024/ })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: /February 10th, 2024/ })).toBeEnabled();
  },
});

export const WeekNumbers = meta.story({
  render: () => <Calendar mode='single' defaultMonth={FEBRUARY_2024} showWeekNumber />,
});

// A calendar's own day button needs a ReactElement, as react-day-picker's
// components do.
function BoldDayButton(props: DayButtonProps): ReactElement {
  return <CalendarDayButton {...props} className='font-bold' />;
}

// A day button of its own, built on CalendarDayButton.
export const OwnDayButton = meta.story({
  render: () => (
    <Calendar
      mode='single'
      defaultMonth={FEBRUARY_2024}
      components={{ DayButton: BoldDayButton }}
    />
  ),
});
