import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Progress, ProgressLabel, ProgressValue } from '../../src';

const meta = preview.meta({
  title: 'Feedback/Progress',
  component: Progress,
  args: { value: 40 },
  render: (args) => (
    <Progress {...args} className='w-64'>
      <ProgressLabel>Uploading</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Uploading' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );
  },
});

export const Complete = meta.story({ args: { value: 100 } });

// Base UI documents a null value as the indeterminate bar.
// oxlint-disable-next-line unicorn/no-null
export const Indeterminate = meta.story({ args: { value: null } });
