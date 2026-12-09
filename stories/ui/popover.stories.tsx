import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '../../src';
import type { PopoverContentProps } from '../../src';
import { POPUP_ALIGNS, POPUP_SIDES, useWriteBack } from '../playground';

// The popover's props, and where its content stands beside the trigger.
type PopoverArgs = ComponentProps<typeof Popover> & Pick<PopoverContentProps, 'side' | 'align'>;

const meta: Meta<PopoverArgs> = {
  title: 'Overlays/Popover',
  component: Popover,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    side: { control: 'select', options: POPUP_SIDES },
    align: { control: 'select', options: POPUP_ALIGNS },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A popover of filters, opened from its trigger.
function FiltersPopover({ side, align, ...props }: PopoverArgs): ReactNode {
  return (
    <Popover {...props}>
      <PopoverTrigger render={<Button variant='outline' className='m-4' />}>Filters</PopoverTrigger>
      <PopoverContent side={side} align={align}>
        <PopoverHeader>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Shown in the list.</PopoverDescription>
        </PopoverHeader>
        <p className='m-0'>Some text in a popover.</p>
      </PopoverContent>
    </Popover>
  );
}

// Writes each change of `open` back to the args, so that the panel shows it.
function PopoverPlayground(args: PopoverArgs): ReactElement {
  const writeBack = useWriteBack<typeof args>();
  return <FiltersPopover {...args} onOpenChange={writeBack('open')} />;
}

// Starts closed. The trigger and the Open control in the panel both open it.
export const Playground: Story = {
  args: { open: false, side: 'bottom', align: 'center' },
  render: PopoverPlayground,
};

// Opened by a click on its trigger.
export const OpensFromTrigger: Story = {
  render: () => <FiltersPopover />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
    const popup = await screen.findByRole('dialog', { name: 'Filters' });
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(popup).toBeVisible();
    });
  },
};
