import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Switch } from '../../src';

const meta: Meta<typeof Switch> = {
  title: 'Inputs/Switch',
  component: Switch,
  args: { onCheckedChange: fn() },
  // Named by the label around it, as Base UI documents. The rule does not know
  // that a Switch is a control.
  render: (args) => (
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control
    <label className='flex items-center gap-1.5 text-xs'>
      <Switch {...args} />
      Live updates
    </label>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {};

export const TurnsOnWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Live updates' });
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalled();
  },
};

export const On: Story = { args: { defaultChecked: true } };

export const Small: Story = { args: { size: 'sm', defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };
