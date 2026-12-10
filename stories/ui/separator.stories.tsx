import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Separator } from '../../src';

const meta = preview.meta({
  title: 'Layout/Separator',
  component: Separator,
});

export const Horizontal = meta.story({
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
});

export const Vertical = meta.story({
  args: { orientation: 'vertical' },
  render: (args) => (
    <div className='flex h-4 items-center gap-2 text-xs'>
      Chart
      <Separator {...args} />
      Table
    </div>
  ),
});
