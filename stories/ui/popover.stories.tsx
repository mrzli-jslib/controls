import type { Meta, StoryObj } from '@storybook/react-vite';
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

const meta: Meta<typeof Popover> = {
  title: 'Overlays/Popover',
  component: Popover,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const WithTrigger: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant='outline' className='m-4' />}>Filters</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Shown in the list.</PopoverDescription>
        </PopoverHeader>
        <p className='m-0'>Some text in a popover.</p>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
    const popup = await screen.findByRole('dialog', { name: 'Filters' });
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(popup).toBeVisible();
    });
  },
};

// Open from the start, aligned to the start of its trigger.
export const OpenAtStart: Story = {
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger render={<Button variant='outline' className='m-4' />}>
        The trigger
      </PopoverTrigger>
      <PopoverContent align='start' className='w-56'>
        <p className='m-0'>A popover aligned to the start of its trigger.</p>
      </PopoverContent>
    </Popover>
  ),
};
