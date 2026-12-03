import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Input,
  Label,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../src';

const meta: Meta<typeof Sheet> = {
  title: 'Overlays/Sheet',
  component: Sheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// Opened from its trigger, at the right, and closed by its Cancel button.
export const WithTrigger: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button variant='outline' className='m-4' />}>Settings</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>They apply to every list.</SheetDescription>
        </SheetHeader>
        <div className='flex flex-col gap-1.5 px-3'>
          <Label htmlFor='sheet-name'>Name</Label>
          <Input id='sheet-name' autoComplete='off' defaultValue='Breakouts' />
        </div>
        <SheetFooter>
          <Button>Save</Button>
          <SheetClose render={<Button variant='outline' />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    const sheet = await screen.findByRole('dialog', { name: 'Settings' });
    // It slides in, so it is visible once the transition has started to show it.
    await waitFor(async () => {
      await expect(sheet).toBeVisible();
    });
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(async () => {
      await expect(screen.queryByRole('dialog')).toBeNull();
    });
  },
};

// Open from the start, at the left, without the close button in its corner.
export const OpenAtLeft: Story = {
  render: () => (
    <Sheet defaultOpen>
      <SheetContent side='left' showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>Lists</SheetTitle>
          <SheetDescription>The lists of symbols.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button variant='outline' />}>Close</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

// Open from the start, at the bottom, as tall as its content.
export const OpenAtBottom: Story = {
  render: () => (
    <Sheet defaultOpen>
      <SheetContent side='bottom'>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Shown in the list.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ),
};
