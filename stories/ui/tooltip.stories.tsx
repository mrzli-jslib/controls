import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../src';

const meta: Meta<typeof Tooltip> = {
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
};

export default meta;

type Story = StoryObj<typeof meta>;

// Shown while the pointer rests on the trigger, or it has the focus.
export const OnHover: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger render={<Button variant='outline' />}>Hover me</TooltipTrigger>
      <TooltipContent>What the button does</TooltipContent>
    </Tooltip>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Hover me' }));
    const content = await screen.findByText('What the button does');
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(content).toBeVisible();
    });
  },
};

export const Open: Story = {
  render: () => (
    <Tooltip defaultOpen>
      <TooltipTrigger render={<Button variant='outline' />}>The trigger</TooltipTrigger>
      <TooltipContent side='bottom'>
        A tooltip open from the start, below its trigger, with a longer text that wraps once it
        reaches its largest width.
      </TooltipContent>
    </Tooltip>
  ),
};
