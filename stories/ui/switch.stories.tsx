import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment, type ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { SWITCH_SIZES, Switch, type SwitchProps } from '../../src';

// A switch named by the label around it, as Base UI documents.
function renderSwitch(args: SwitchProps, label: string): ReactElement {
  return (
    <label className='flex items-center gap-1.5 text-xs'>
      <Switch {...args} />
      {label}
    </label>
  );
}

const meta: Meta<typeof Switch> = {
  title: 'Inputs/Switch',
  component: Switch,
  args: { onCheckedChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: SWITCH_SIZES } },
  render: (args) => renderSwitch(args, 'Live updates'),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { checked: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return renderSwitch(
      {
        ...args,
        onCheckedChange: (checked, eventDetails) => {
          args.onCheckedChange?.(checked, eventDetails);
          updateArgs({ checked });
        },
      },
      'Live updates',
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

// The switch in every size, a row for each size, off and on.
export const AllLooks: Story = {
  render: () => (
    <div className='grid w-fit grid-cols-[auto_repeat(2,auto)] items-center gap-x-4 gap-y-2'>
      {SWITCH_SIZES.map((size) => (
        <div key={size} className='contents'>
          <span className='text-xs text-muted-foreground'>{size}</span>
          {[false, true].map((checked) => (
            <Fragment key={String(checked)}>
              {renderSwitch(
                { size, defaultChecked: checked },
                `${size}, ${checked ? 'on' : 'off'}`,
              )}
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultChecked: true } };

export const Invalid: Story = { args: { 'aria-invalid': true } };
