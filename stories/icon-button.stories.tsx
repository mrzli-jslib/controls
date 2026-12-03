import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pencil, Trash2 } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import { BUTTON_VARIANTS, ICON_BUTTON_SIZES, IconButton } from '../src';

const meta: Meta<typeof IconButton> = {
  title: 'Controls/Icon button',
  component: IconButton,
  args: { title: 'Rename it', icon: <Pencil />, onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: BUTTON_VARIANTS },
    size: { control: 'inline-radio', options: ICON_BUTTON_SIZES },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Rename it' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

// Its icon turns the destructive color under the pointer.
export const Danger: Story = { args: { title: 'Delete it', icon: <Trash2 />, danger: true } };

// A short accessible name beside a longer tooltip.
export const Named: Story = {
  args: { title: 'Rename it: its tags keep their labels', label: 'Rename' },
};

export const Disabled: Story = { args: { disabled: true } };

export const Filled: Story = { args: { variant: 'default' } };

export const Ghost: Story = { args: { variant: 'ghost' } };

// A row's, smaller.
export const Small: Story = { args: { size: 'icon-sm', variant: 'ghost' } };

// A toggle that is on.
export const Pressed: Story = { args: { 'aria-pressed': true } };
