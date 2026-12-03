import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Progress, ProgressLabel, ProgressValue } from '../../src';

const meta: Meta<typeof Progress> = {
  title: 'Feedback/Progress',
  component: Progress,
  args: { value: 40 },
  render: (args) => (
    <Progress {...args} className='w-64'>
      <ProgressLabel>Uploading</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Uploading' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    );
  },
};

export const Complete: Story = { args: { value: 100 } };

// Base UI documents a null value as the indeterminate bar.
// oxlint-disable-next-line unicorn/no-null
export const Indeterminate: Story = { args: { value: null } };
