import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { AspectRatio } from '../../src';

const meta = preview.meta({
  title: 'Layout/Aspect ratio',
  component: AspectRatio,
  args: { ratio: 16 / 9 },
  render: (args) => (
    <AspectRatio {...args} className='w-64 bg-muted'>
      <div className='absolute inset-0 flex items-center justify-center text-xs'>16:9</div>
    </AspectRatio>
  ),
});

export const Wide = meta.story({
  play: async ({ canvas }) => {
    const box = canvas.getByText('16:9').parentElement?.getBoundingClientRect();
    await expect(box?.width).toBe(256);
    await expect(box?.height).toBe(144);
  },
});

export const Square = meta.story({ args: { ratio: 1 } });
