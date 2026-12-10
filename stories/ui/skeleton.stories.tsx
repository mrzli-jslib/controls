import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Skeleton } from '../../src';

const meta = preview.meta({
  title: 'Feedback/Skeleton',
  component: Skeleton,
});

export const Line = meta.story({
  args: { className: 'h-4 w-40' },
  render: (args) => <Skeleton {...args} data-testid='line' />,
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('line')).toBeVisible();
  },
});

export const CardPlaceholder = meta.story({
  render: () => (
    <div className='flex items-center gap-2'>
      <Skeleton className='size-10' />
      <div className='flex flex-col gap-1.5'>
        <Skeleton className='h-3 w-40' />
        <Skeleton className='h-3 w-28' />
      </div>
    </div>
  ),
});
