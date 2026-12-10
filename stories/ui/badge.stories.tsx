import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { BADGE_VARIANTS, Badge } from '../../src';

const meta = preview.meta({
  title: 'Data display/Badge',
  component: Badge,
  args: { children: 'Beta' },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Beta')).toBeVisible();
  },
});

export const Variants = meta.story({
  render: () => (
    <div className='flex gap-2'>
      {BADGE_VARIANTS.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
});

export const AsLink = meta.story({
  render: () => (
    // The link's text is the badge's children, which the rule cannot see.
    // oxlint-disable-next-line jsx-a11y/control-has-associated-label
    <Badge variant='outline' render={<a href='#changes' />}>
      What is new
    </Badge>
  ),
});
