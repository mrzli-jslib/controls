import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
} from '../../src';

const meta: Meta<typeof Dialog> = {
  title: 'Overlays/Dialog',
  component: Dialog,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// Opened from its trigger.
export const WithTrigger: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant='outline' className='m-4' />}>
        Delete the set
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete the set</DialogTitle>
          <DialogDescription>The set and its tags are removed from the disk.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
          <Button variant='destructive'>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete the set' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete the set' });
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(dialog).toBeVisible();
    });
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(async () => {
      await expect(screen.queryByRole('dialog')).toBeNull();
    });
  },
};

// Open from the start, with a field, and a Close button in its footer in place
// of the one in its corner.
export const Open: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>New tag set</DialogTitle>
        </DialogHeader>
        <div className='flex items-center gap-2 text-xs'>
          <label htmlFor='set-name'>Name</label>
          <Input id='set-name' autoComplete='off' defaultValue='Breakouts' />
        </div>
        <DialogFooter showCloseButton>
          <Button>Start the set</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
