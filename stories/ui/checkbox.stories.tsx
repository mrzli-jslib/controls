import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Checkbox } from '../../src';

const meta: Meta<typeof Checkbox> = {
  title: 'Inputs/Checkbox',
  component: Checkbox,
  args: { onCheckedChange: fn() },
  // Named by the label around it, as Base UI documents. The rule does not know
  // that a Checkbox is a control.
  render: (args) => (
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control
    <label className='flex items-center gap-1.5 text-xs'>
      <Checkbox {...args} />
      Opening range
    </label>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};

export const ChecksWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Opening range' });
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalled();
  },
};

export const Checked: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };
