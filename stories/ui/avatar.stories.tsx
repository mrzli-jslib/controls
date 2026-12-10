import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '../../src';

// A 1 px image that loads at once.
const IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';

const meta = preview.meta({
  title: 'Data display/Avatar',
  component: Avatar,
});

export const WithImage = meta.story({
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src={IMAGE} alt='Ada' />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('img', { name: 'Ada' })).toBeVisible();
  },
});

export const Fallback = meta.story({
  render: (args) => (
    <Avatar {...args}>
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('AL')).toBeVisible();
  },
});

export const Large = meta.story({
  args: { size: 'lg' },
  render: Fallback.input.render,
});

export const WithBadge = meta.story({
  render: (args) => (
    <Avatar {...args}>
      <AvatarFallback>AL</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  ),
});

export const Group = meta.story({
  render: () => (
    <AvatarGroup>
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>GH</AvatarFallback>
      </Avatar>
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  ),
});
