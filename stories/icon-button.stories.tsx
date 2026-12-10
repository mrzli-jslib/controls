import { Pencil, Trash2 } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import preview from '../.storybook/preview';
import { BUTTON_VARIANTS, ICON_BUTTON_SIZES, IconButton } from '../src';

const meta = preview.meta({
  title: 'Actions/Icon button',
  component: IconButton,
  args: { title: 'Rename it', icon: <Pencil />, onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: BUTTON_VARIANTS },
    size: { control: 'inline-radio', options: ICON_BUTTON_SIZES },
  },
});

// The button as on a page: its look, size, title and state are the args.
export const Playground = meta.story();

export const CallsOnClickWhenClicked = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Rename it' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

// Its icon turns the destructive color under the pointer.
export const Danger = meta.story({ args: { title: 'Delete it', icon: <Trash2 />, danger: true } });

export const Disabled = meta.story({ args: { disabled: true } });

// Every look in every size, a row for each look.
export const AllLooks = meta.story({
  render: () => (
    <div className='grid w-fit grid-cols-[auto_repeat(4,auto)] items-center gap-2'>
      {BUTTON_VARIANTS.map((variant) => (
        <div key={variant} className='contents'>
          <span className='text-xs text-muted-foreground'>{variant}</span>
          {ICON_BUTTON_SIZES.map((size) => (
            <IconButton
              key={size}
              variant={variant}
              size={size}
              title={`${variant}, ${size}`}
              icon={<Pencil />}
            />
          ))}
        </div>
      ))}
    </div>
  ),
});

// A toggle that is on.
export const Pressed = meta.story({ args: { 'aria-pressed': true } });
