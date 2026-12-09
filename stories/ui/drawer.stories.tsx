import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactElement, ReactNode } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '../../src';
import type { DrawerProps } from '../../src';

const meta: Meta<typeof Drawer> = {
  title: 'Overlays/Drawer',
  component: Drawer,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    swipeDirection: { control: 'select', options: ['down', 'up', 'left', 'right'] },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A drawer of filters, opened from its trigger.
function FiltersDrawer(props: DrawerProps): ReactNode {
  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button variant='outline' className='m-4' />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Shown in the list. Swipe toward its edge to close.</DrawerDescription>
        </DrawerHeader>
        <p className='m-0 p-3'>Some filters.</p>
        <DrawerFooter>
          <Button>Apply</Button>
          <DrawerClose render={<Button variant='outline' />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

// Writes each change of `open` back to the args, so that the panel shows it.
function DrawerPlayground(args: DrawerProps): ReactElement {
  const [, updateArgs] = useArgs();
  return (
    <FiltersDrawer
      {...args}
      onOpenChange={(open) => {
        updateArgs({ open });
      }}
    />
  );
}

// Starts closed. The trigger and the Open control in the panel both open it.
export const Playground: Story = {
  args: { open: false, swipeDirection: 'down', showSwipeHandle: true },
  render: DrawerPlayground,
};

// Opened from its trigger, at the bottom, and closed by its Cancel button.
export const OpensFromTriggerAndClosesOnCancel: Story = {
  render: () => <FiltersDrawer showSwipeHandle />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Filters' }));
    const drawer = await screen.findByRole('dialog', { name: 'Filters' });
    // It slides in, so it is visible once the transition has started to show it.
    await waitFor(async () => {
      await expect(drawer).toBeVisible();
    });
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(async () => {
      await expect(screen.queryByRole('dialog')).toBeNull();
    });
  },
};

// Open from the start, at the bottom, and stopping at a third of the page's
// height, from where a swipe up opens it fully.
export const OpenWithSnapPoints: Story = {
  render: () => (
    <Drawer defaultOpen snapPoints={[0.33, 1]} showSwipeHandle>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Favorites</DrawerTitle>
          <DrawerDescription>Swipe up to see all of it.</DrawerDescription>
        </DrawerHeader>
        <ul className='m-0 flex flex-col gap-1 p-3'>
          {['Apple', 'Cherry', 'Banana', 'Apricot', 'Grape', 'Melon', 'Lemon'].map((fruit) => (
            <li key={fruit}>{fruit}</li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  ),
};
