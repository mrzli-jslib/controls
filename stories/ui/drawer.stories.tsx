import type { Meta, StoryObj } from '@storybook/react-vite';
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

const meta: Meta<typeof Drawer> = {
  title: 'Overlays/Drawer',
  component: Drawer,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// Opened from its trigger, at the bottom, and closed by its Cancel button.
export const WithTrigger: Story = {
  render: () => (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant='outline' className='m-4' />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Shown in the list. Swipe down to close.</DrawerDescription>
        </DrawerHeader>
        <p className='m-0 p-3'>Some filters.</p>
        <DrawerFooter>
          <Button>Apply</Button>
          <DrawerClose render={<Button variant='outline' />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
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

// Open from the start, at the right, with a swipe handle at its edge.
export const OpenAtRight: Story = {
  render: () => (
    <Drawer defaultOpen swipeDirection='right' showSwipeHandle>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Lists</DrawerTitle>
          <DrawerDescription>Swipe right to close.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant='outline' />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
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
