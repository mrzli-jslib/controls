import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import {
  NATIVE_SELECT_SIZES,
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '../../src';

const meta: Meta<typeof NativeSelect> = {
  title: 'Inputs/Native select',
  component: NativeSelect,
  args: {
    'aria-label': 'Measure',
    onChange: fn(),
    children: [
      <NativeSelectOption key='height' value='height'>
        Height
      </NativeSelectOption>,
      <NativeSelectOption key='weight' value='weight'>
        Weight
      </NativeSelectOption>,
      <NativeSelectOption key='count' value='count'>
        Total count
      </NativeSelectOption>,
    ],
  },
  argTypes: {
    size: { control: 'inline-radio', options: NATIVE_SELECT_SIZES },
    value: { control: 'inline-radio', options: ['height', 'weight', 'count'] },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { value: 'weight' },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <NativeSelect
        {...args}
        onChange={(event) => {
          args.onChange?.(event);
          updateArgs({ value: event.target.value });
        }}
      />
    );
  },
};

// The select in every size.
export const AllLooks: Story = {
  render: (args) => (
    <div className='grid w-fit grid-cols-[auto_auto] items-center gap-2'>
      {NATIVE_SELECT_SIZES.map((size) => (
        <div key={size} className='contents'>
          <span className='text-xs text-muted-foreground'>{size}</span>
          <NativeSelect
            {...args}
            size={size}
            defaultValue='weight'
            aria-label={`Measure, ${size}`}
          />
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'weight' } };

export const Invalid: Story = { args: { 'aria-invalid': true, defaultValue: 'weight' } };

// Options in groups, under their labels.
export const Groups: Story = {
  args: {
    defaultValue: 'week',
    children: [
      <NativeSelectOptGroup key='calendar' label='Calendar'>
        <NativeSelectOption value='day'>Day</NativeSelectOption>
        <NativeSelectOption value='week'>Week</NativeSelectOption>
      </NativeSelectOptGroup>,
      <NativeSelectOptGroup key='clock' label='Clock'>
        <NativeSelectOption value='hour'>Hour</NativeSelectOption>
      </NativeSelectOptGroup>,
    ],
  },
};
