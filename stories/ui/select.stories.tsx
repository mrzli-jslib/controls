import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, screen, waitFor } from 'storybook/test';

import {
  SELECT_SIZES,
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectSize,
  type SelectTriggerProps,
} from '../../src';

type SelectProps = ComponentProps<typeof Select<string>>;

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

// A select of the units, with the props of the select and of its trigger.
function renderUnitSelect(props: SelectProps, triggerProps: SelectTriggerProps): ReactElement {
  return (
    <Select items={UNITS} {...props}>
      <SelectTrigger aria-label='Unit' className='w-32' {...triggerProps}>
        <SelectValue placeholder='Pick a unit' />
      </SelectTrigger>
      <SelectContent>
        <UnitItems />
      </SelectContent>
    </Select>
  );
}

// The size belongs to the trigger, so the Playground adds it to the select's args.
type PlaygroundArgs = SelectProps & { readonly size?: SelectSize };

// No unit is picked at first, so the trigger shows its placeholder.
export const Playground: StoryObj<PlaygroundArgs> = {
  // Base UI's `null` means no pick, while `undefined` leaves the select uncontrolled.
  // oxlint-disable-next-line unicorn/no-null
  args: { items: UNITS, value: null, onValueChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: SELECT_SIZES } },
  render: function Render({ size, ...args }) {
    const [, updateArgs] = useArgs();
    return (
      <div className='m-4'>
        {renderUnitSelect(
          {
            ...args,
            onValueChange: (value, eventDetails) => {
              args.onValueChange?.(value, eventDetails);
              updateArgs({ value });
            },
          },
          { size },
        )}
      </div>
    );
  },
};

// A click on the trigger opens the list, and a click on an item picks it and
// closes the list.
export const PicksTheClickedItem: Story = {
  render: () => <div className='m-4'>{renderUnitSelect({ defaultValue: 'day' }, {})}</div>,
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

// The trigger in every size, with a unit picked and with its placeholder.
export const AllLooks: Story = {
  render: () => (
    <div className='m-4 grid w-fit grid-cols-[auto_repeat(2,auto)] items-center gap-2'>
      {SELECT_SIZES.map((size) => (
        <div key={size} className='contents'>
          <span className='text-xs text-muted-foreground'>{size}</span>
          {renderUnitSelect({ defaultValue: 'week' }, { size, 'aria-label': `Unit, ${size}` })}
          {renderUnitSelect({}, { size, 'aria-label': `Unit, ${size}, empty` })}
        </div>
      ))}
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div className='m-4'>
      {renderUnitSelect({ defaultValue: 'week' }, { 'aria-invalid': true })}
    </div>
  ),
};

// Disabled: dimmed, and a click doesn't open it.
export const Disabled: Story = {
  render: () => (
    <div className='m-4'>{renderUnitSelect({ defaultValue: 'week', disabled: true }, {})}</div>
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
