import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Checkbox, Input, Label } from '../../src';

const meta: Meta<typeof Label> = {
  title: 'Basics/Label',
  component: Label,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const WithInput: Story = {
  render: () => (
    <div className='flex w-48 flex-col gap-1.5'>
      <Label htmlFor='symbol'>Symbol</Label>
      <Input id='symbol' />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Symbol' })).toBeVisible();
  },
};

// Dimmed, since the checkbox before it, which has the peer class, is disabled.
export const WithDisabledCheckbox: Story = {
  render: () => (
    <div className='flex items-center gap-2'>
      <Checkbox id='grid' disabled />
      <Label htmlFor='grid'>Show the grid</Label>
    </div>
  ),
};
