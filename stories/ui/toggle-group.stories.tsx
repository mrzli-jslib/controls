import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold, Italic, Underline } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import { ToggleGroup, ToggleGroupItem } from '../../src';

const meta: Meta<typeof ToggleGroup> = {
  title: 'Actions/Toggle group',
  component: ToggleGroup,
  args: { 'aria-label': 'Text style', multiple: true, onValueChange: fn() },
  render: (args) => (
    <ToggleGroup {...args}>
      <ToggleGroupItem value='bold' aria-label='Bold'>
        <Bold />
      </ToggleGroupItem>
      <ToggleGroupItem value='italic' aria-label='Italic'>
        <Italic />
      </ToggleGroupItem>
      <ToggleGroupItem value='underline' aria-label='Underline'>
        <Underline />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PressesAnItemWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const bold = canvas.getByRole('button', { name: 'Bold' });
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onValueChange).toHaveBeenCalled();
  },
};

export const Joined: Story = { args: { variant: 'outline', spacing: 0, defaultValue: ['bold'] } };

export const Vertical: Story = { args: { orientation: 'vertical', variant: 'outline' } };

export const Small: Story = { args: { size: 'sm' } };

export const Disabled: Story = { args: { disabled: true } };
