import { Fragment, type ReactElement } from 'react';
import { expect, fn } from 'storybook/test';

import preview from '../../.storybook/preview';
import { SWITCH_SIZES, Switch, type SwitchProps } from '../../src';
import { useWriteBack } from '../playground';

// A switch named by the label around it, as Base UI documents.
function renderSwitch(args: SwitchProps, label: string): ReactElement {
  return (
    <label className='flex items-center gap-1.5 text-xs'>
      <Switch {...args} />
      {label}
    </label>
  );
}

const meta = preview.meta({
  title: 'Inputs/Switch',
  component: Switch,
  args: { onCheckedChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: SWITCH_SIZES } },
  render: (args) => renderSwitch(args, 'Live updates'),
});

export const Playground = meta.story({
  args: { checked: false },
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return renderSwitch(
      {
        ...args,
        onCheckedChange: writeBack('checked', { action: args.onCheckedChange }),
      },
      'Live updates',
    );
  },
});

export const TurnsOnWhenClicked = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Live updates' });
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalled();
  },
});

// The switch in every size, a row for each size, off and on.
export const AllLooks = meta.story({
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
});

export const Disabled = meta.story({ args: { disabled: true, defaultChecked: true } });

export const Invalid = meta.story({ args: { 'aria-invalid': true } });
