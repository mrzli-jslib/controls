import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold, Italic, Underline } from 'lucide-react';
import type { ComponentProps, ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { TOGGLE_SIZES, TOGGLE_VARIANTS, ToggleGroup, ToggleGroupItem } from '../../src';

function renderGroup(args: ComponentProps<typeof ToggleGroup>): ReactElement {
  return (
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
  );
}

const meta: Meta<typeof ToggleGroup> = {
  title: 'Actions/Toggle group',
  component: ToggleGroup,
  args: { 'aria-label': 'Text style', multiple: true, onValueChange: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: TOGGLE_VARIANTS },
    size: { control: 'inline-radio', options: TOGGLE_SIZES },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
  },
  render: renderGroup,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The group as on a page: its value is an arg, written back on a click.
export const Playground: Story = {
  args: { value: [] },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return renderGroup({
      ...args,
      onValueChange: (value, details) => {
        args.onValueChange?.(value, details);
        updateArgs({ value });
      },
    });
  },
};

export const PressesAnItemWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const bold = canvas.getByRole('button', { name: 'Bold' });
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onValueChange).toHaveBeenCalled();
  },
};

// Without `multiple`, pressing an item releases the one pressed before.
export const ReleasesThePreviousItemWhenAnotherIsPressed: Story = {
  args: { multiple: false },
  play: async ({ canvas, userEvent }) => {
    const bold = canvas.getByRole('button', { name: 'Bold' });
    const italic = canvas.getByRole('button', { name: 'Italic' });
    await userEvent.click(bold);
    await userEvent.click(italic);
    await expect(bold).toHaveAttribute('aria-pressed', 'false');
    await expect(italic).toHaveAttribute('aria-pressed', 'true');
  },
};

export const Joined: Story = { args: { variant: 'outline', spacing: 0, defaultValue: ['bold'] } };

export const Vertical: Story = { args: { orientation: 'vertical', variant: 'outline' } };

export const Disabled: Story = { args: { disabled: true } };
