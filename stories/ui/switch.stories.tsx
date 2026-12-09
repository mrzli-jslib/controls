import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { SWITCH_SIZES, Switch } from '../../src';

const meta: Meta<typeof Switch> = {
  title: 'Inputs/Switch',
  component: Switch,
  args: { onCheckedChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: SWITCH_SIZES } },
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

export const Playground: Story = {
  args: { checked: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      // oxlint-disable-next-line jsx-a11y/label-has-associated-control
      <label className='flex items-center gap-1.5 text-xs'>
        <Switch
          {...args}
          onCheckedChange={(checked, eventDetails) => {
            args.onCheckedChange?.(checked, eventDetails);
            updateArgs({ checked });
          }}
        />
        Live updates
      </label>
    );
  },
};

export const TurnsOnWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Live updates' });
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };
