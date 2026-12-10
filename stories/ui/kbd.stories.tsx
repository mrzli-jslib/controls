import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Kbd, KbdGroup } from '../../src';

const meta = preview.meta({
  title: 'Data display/Kbd',
  component: Kbd,
});

export const Single = meta.story({
  args: { children: 'Esc' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Esc')).toBeVisible();
  },
});

export const Group = meta.story({
  render: () => (
    <KbdGroup>
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
});
