import type { Meta, StoryObj } from '@storybook/react-vite';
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
    defaultValue: 'weight',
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
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm' } };

export const Disabled: Story = { args: { disabled: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };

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
