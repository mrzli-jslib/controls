import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Button, Spinner } from '../../src';

const meta = preview.meta({
  title: 'Feedback/Spinner',
  component: Spinner,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Loading' })).toBeVisible();
  },
});

export const InButton = meta.story({
  render: () => (
    <Button disabled>
      <Spinner data-icon='inline-start' />
      Saving
    </Button>
  ),
});
