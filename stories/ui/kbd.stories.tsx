import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { Kbd, KbdGroup } from '../../src';

const meta: Meta<typeof Kbd> = {
  title: 'Data display/Kbd',
  component: Kbd,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: { children: 'Esc' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Esc')).toBeVisible();
  },
};

export const Group: Story = {
  render: () => (
    <KbdGroup>
      <Kbd>Ctrl</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
};
