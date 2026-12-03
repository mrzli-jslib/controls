import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { AspectRatio } from '../../src';

const meta: Meta<typeof AspectRatio> = {
  title: 'Basics/Aspect ratio',
  component: AspectRatio,
  args: { ratio: 16 / 9 },
  render: (args) => (
    <AspectRatio {...args} className='w-64 bg-muted'>
      <div className='absolute inset-0 flex items-center justify-center text-xs'>16:9</div>
    </AspectRatio>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Wide: Story = {
  play: async ({ canvas }) => {
    const box = canvas.getByText('16:9').parentElement?.getBoundingClientRect();
    await expect(box?.width).toBe(256);
    await expect(box?.height).toBe(144);
  },
};

export const Square: Story = { args: { ratio: 1 } };
