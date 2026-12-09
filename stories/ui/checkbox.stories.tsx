import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { Checkbox } from '../../src';

// A checkbox named by the label around it, as Base UI documents. The rule does
// not know that a Checkbox is a control.
function renderCheckbox(args: ComponentProps<typeof Checkbox>): ReactElement {
  return (
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control
    <label className='flex items-center gap-1.5 text-xs'>
      <Checkbox {...args} />
      Remember me
    </label>
  );
}

const meta: Meta<typeof Checkbox> = {
  title: 'Inputs/Checkbox',
  component: Checkbox,
  args: { onCheckedChange: fn() },
  render: renderCheckbox,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { checked: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return renderCheckbox({
      ...args,
      onCheckedChange: (checked, eventDetails) => {
        args.onCheckedChange?.(checked, eventDetails);
        updateArgs({ checked });
      },
    });
  },
};

export const ChecksWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Remember me' });
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };
