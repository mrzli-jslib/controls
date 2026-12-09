import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../src';
import type { TooltipContentProps } from '../../src';

// The tooltip's props, where its content stands beside the trigger, and its text.
type TooltipArgs = ComponentProps<typeof Tooltip> &
  Pick<TooltipContentProps, 'side' | 'align'> & { readonly text: string };

const meta: Meta<TooltipArgs> = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className='p-10'>
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    text: { control: 'text' },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A button with a tooltip.
function HoverMeTooltip({ side, align, text, ...props }: TooltipArgs): ReactNode {
  return (
    <Tooltip {...props}>
      <TooltipTrigger render={<Button variant='outline' />}>Hover me</TooltipTrigger>
      <TooltipContent side={side} align={align}>
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

// Writes each change of `open` back to the args, so that the panel shows it.
function TooltipPlayground(args: TooltipArgs): ReactElement {
  const [, updateArgs] = useArgs();
  return (
    <HoverMeTooltip
      {...args}
      onOpenChange={(open) => {
        updateArgs({ open });
      }}
    />
  );
}

// Starts closed. Resting the pointer on the button and the Open control in the
// panel both show it. A long text wraps at the tooltip's largest width.
export const Playground: Story = {
  args: { open: false, side: 'top', align: 'center', text: 'What the button does' },
  render: TooltipPlayground,
};

// Shown while the pointer rests on the trigger, or it has the focus.
export const OnHover: Story = {
  args: { text: 'What the button does' },
  render: (args) => <HoverMeTooltip {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Hover me' }));
    const content = await screen.findByText('What the button does');
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(content).toBeVisible();
    });
  },
};
