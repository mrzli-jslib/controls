import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, screen, waitFor } from 'storybook/test';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../../src';

const meta: Meta<typeof Select<string>> = {
  title: 'Inputs/Select',
  component: Select,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    items: { control: false },
    // oxlint-disable-next-line unicorn/no-null
    value: { control: 'select', options: [null, 'day', 'week', 'month'] },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

const UNITS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
] as const;

function UnitItems() {
  return (
    <SelectGroup>
      {UNITS.map((unit) => (
        <SelectItem key={unit.value} value={unit.value}>
          {unit.label}
        </SelectItem>
      ))}
    </SelectGroup>
  );
}

// No unit is picked at first, so the trigger shows its placeholder.
export const Playground: Story = {
  // Base UI's `null` means no pick, while `undefined` leaves the select uncontrolled.
  // oxlint-disable-next-line unicorn/no-null
  args: { items: UNITS, value: null, onValueChange: fn() },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div className='m-4'>
        <Select
          {...args}
          onValueChange={(value, eventDetails) => {
            args.onValueChange?.(value, eventDetails);
            updateArgs({ value });
          }}
        >
          <SelectTrigger aria-label='Unit' className='w-32'>
            <SelectValue placeholder='Pick a unit' />
          </SelectTrigger>
          <SelectContent>
            <UnitItems />
          </SelectContent>
        </Select>
      </div>
    );
  },
};

// A click on the trigger opens the list, and a click on an item picks it and
// closes the list.
export const PicksTheClickedItem: Story = {
  render: () => (
    <div className='m-4'>
      <Select items={UNITS} defaultValue='day'>
        <SelectTrigger aria-label='Unit' className='w-32'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <UnitItems />
        </SelectContent>
      </Select>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Unit' });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Week' }));
    await waitFor(async () => {
      await expect(screen.queryByRole('listbox')).toBeNull();
    });
    await expect(trigger).toHaveTextContent('Week');
  },
};

export const Invalid: Story = {
  render: () => (
    <div className='m-4'>
      <Select items={UNITS} defaultValue='week'>
        <SelectTrigger aria-label='Unit' aria-invalid className='w-32'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <UnitItems />
        </SelectContent>
      </Select>
    </div>
  ),
};

// Disabled: dimmed, and a click doesn't open it.
export const Disabled: Story = {
  render: () => (
    <div className='m-4'>
      <Select items={UNITS} defaultValue='week' disabled>
        <SelectTrigger aria-label='Unit' className='w-32'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <UnitItems />
        </SelectContent>
      </Select>
    </div>
  ),
};

// The labels of the periods, by their values.
const PERIODS = { day: 'Day', week: 'Week', hour: 'Hour', minute: 'Minute' };

// Open from the start below its trigger, with its items in two groups under
// their labels and a line between them.
export const OpenWithGroups: Story = {
  render: () => (
    <div className='m-4'>
      <Select items={PERIODS} defaultValue='week' defaultOpen>
        <SelectTrigger aria-label='Period' className='w-40'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            <SelectGroupLabel>Calendar</SelectGroupLabel>
            <SelectItem value='day'>Day</SelectItem>
            <SelectItem value='week'>Week</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectGroupLabel>Clock</SelectGroupLabel>
            <SelectItem value='hour'>Hour</SelectItem>
            <SelectItem value='minute' disabled>
              Minute
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
};
