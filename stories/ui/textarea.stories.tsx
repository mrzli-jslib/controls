import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { Textarea } from '../../src';

const meta: Meta<typeof Textarea> = {
  title: 'Basics/Textarea',
  component: Textarea,
  args: { placeholder: 'What the strategy does', className: 'w-96', onChange: fn() },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

// Its height grows with its text.
export const Filled: Story = {
  args: {
    defaultValue:
      "Breakouts composed from blocks: the scan's candidates, the strongest gain first, bought by a stop order at the 10-day high.\n\nThe fill day's low looks ahead.",
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read-only text' } };

export const Invalid: Story = { args: { defaultValue: 'A wrong value', 'aria-invalid': true } };
