import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { BADGE_VARIANTS, Badge } from '../../src';

const meta: Meta<typeof Badge> = {
  title: 'Data display/Badge',
  component: Badge,
  args: { children: 'Beta' },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Beta')).toBeVisible();
  },
};

export const Variants: Story = {
  render: () => (
    <div className='flex gap-2'>
      {BADGE_VARIANTS.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    // The link's text is the badge's children, which the rule cannot see.
    // oxlint-disable-next-line jsx-a11y/control-has-associated-label
    <Badge variant='outline' render={<a href='#changes' />}>
      What is new
    </Badge>
  ),
};
