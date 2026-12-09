import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bold } from 'lucide-react';
import { Fragment, type ComponentProps, type ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { TOGGLE_SIZES, TOGGLE_VARIANTS, Toggle } from '../../src';

function renderToggle(args: ComponentProps<typeof Toggle>): ReactElement {
  return (
    <Toggle aria-label='Bold' {...args}>
      <Bold />
    </Toggle>
  );
}

const meta: Meta<typeof Toggle> = {
  title: 'Actions/Toggle',
  component: Toggle,
  args: { onPressedChange: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: TOGGLE_VARIANTS },
    size: { control: 'inline-radio', options: TOGGLE_SIZES },
  },
  render: renderToggle,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The toggle as on a page: its pressed state is an arg, written back on a click.
export const Playground: Story = {
  args: { pressed: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return renderToggle({
      ...args,
      onPressedChange: (pressed, details) => {
        args.onPressedChange?.(pressed, details);
        updateArgs({ pressed });
      },
    });
  },
};

export const PressedWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: 'Bold' });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(args.onPressedChange).toHaveBeenCalled();
  },
};

// Every look in every size, a row for each look, each size also pressed.
export const AllLooks: Story = {
  render: () => (
    <div className='grid w-fit grid-cols-[auto_repeat(6,auto)] items-center gap-2'>
      {TOGGLE_VARIANTS.map((variant) => (
        <div key={variant} className='contents'>
          <span className='text-xs text-muted-foreground'>{variant}</span>
          {TOGGLE_SIZES.flatMap((size) =>
            [false, true].map((pressed) => (
              <Fragment key={`${size}-${String(pressed)}`}>
                {renderToggle({
                  variant,
                  size,
                  defaultPressed: pressed,
                  'aria-label': `${variant}, ${size}${pressed ? ', pressed' : ''}`,
                })}
              </Fragment>
            )),
          )}
        </div>
      ))}
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true } };
