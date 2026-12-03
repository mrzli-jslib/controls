import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Separator } from '../../src';

const meta: Meta<typeof Separator> = {
  title: 'Layout/Separator',
  component: Separator,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: (args) => (
    <div className='w-64 text-xs'>
      Chart
      <Separator {...args} className='my-2' />
      Table
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator')).toHaveAttribute('data-orientation', 'horizontal');
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className='flex h-4 items-center gap-2 text-xs'>
      Chart
      <Separator {...args} />
      Table
    </div>
  ),
};
