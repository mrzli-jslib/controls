import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import { BUTTON_SIZES, BUTTON_VARIANTS, Button, buttonVariants } from '../../src';

const meta: Meta<typeof Button> = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Button', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: BUTTON_VARIANTS },
    size: { control: 'inline-radio', options: BUTTON_SIZES },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// The button as on a page: its look, size and state are the args.
export const Playground: Story = {};

export const CallsOnClickWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Button' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

// A toggle that is on, as an open popup's trigger shows.
export const Pressed: Story = {
  args: {
    variant: 'outline',
    size: 'icon',
    'aria-label': 'Grid',
    'aria-pressed': true,
    children: <Plus />,
  },
};

// Every look in every size, a row for each look, and each also disabled.
export const AllLooks: Story = {
  render: () => (
    <div className='grid w-fit grid-cols-[auto_repeat(16,auto)] items-center gap-2'>
      {BUTTON_VARIANTS.map((variant) => (
        <div key={variant} className='contents'>
          <span className='text-xs text-muted-foreground'>{variant}</span>
          {[false, true].flatMap((disabled) =>
            BUTTON_SIZES.map((size) => (
              <Button
                key={`${String(disabled)}-${size}`}
                variant={variant}
                size={size}
                disabled={disabled}
                aria-label={`${variant}, ${size}`}
              >
                {size.startsWith('icon') ? <Plus /> : size}
              </Button>
            )),
          )}
        </div>
      ))}
    </div>
  ),
};

// A link that looks like a button: an <a> with the classes of buttonVariants,
// since a link keeps its own role.
export const AsLink: Story = {
  render: () => (
    <a href='#top' className={buttonVariants({ variant: 'outline' })}>
      A link
    </a>
  ),
};
