import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../src';
import type { TooltipContentProps } from '../../src';
import { POPUP_ALIGNS, POPUP_SIDES, useWriteBack } from '../playground';

// The tooltip's props, where its content stands beside the trigger, and its text.
type TooltipArgs = ComponentProps<typeof Tooltip> &
  Pick<TooltipContentProps, 'side' | 'align'> & { readonly text: string };

const meta = preview.type<{ args: TooltipArgs }>().meta({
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
    side: { control: 'select', options: POPUP_SIDES },
    align: { control: 'select', options: POPUP_ALIGNS },
    text: { control: 'text' },
  },
});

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
  const writeBack = useWriteBack<typeof args>();
  return <HoverMeTooltip {...args} onOpenChange={writeBack('open')} />;
}

// Starts closed. Resting the pointer on the button and the Open control in the
// panel both show it. A long text wraps at the tooltip's largest width.
export const Playground = meta.story({
  args: { open: false, side: 'top', align: 'center', text: 'What the button does' },
  render: TooltipPlayground,
});

// Shown while the pointer rests on the trigger, or it has the focus.
export const ShowsTheTooltipWhenHovered = meta.story({
  render: () => <HoverMeTooltip text='What the button does' />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Hover me' }));
    const content = await screen.findByText('What the button does');
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(content).toBeVisible();
    });
  },
});
