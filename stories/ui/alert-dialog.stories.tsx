import type { Meta, StoryObj } from '@storybook/react-vite';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from '../../src';
import { useWriteBack } from '../playground';

const meta: Meta<typeof AlertDialog> = {
  title: 'Overlays/Alert dialog',
  component: AlertDialog,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A dialog whose action deletes the list and closes it, as its caller keeps
// whether it is open.
function DeleteDialog({
  open,
  onOpenChange,
  ...props
}: Omit<ComponentProps<typeof AlertDialog>, 'open' | 'onOpenChange'> & {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}): ReactNode {
  return (
    <AlertDialog {...props} open={open} onOpenChange={onOpenChange}>
      <AlertDialogTrigger render={<Button variant='destructive' className='m-4' />}>
        Delete the list
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          <AlertDialogDescription>
            The list is removed. Its fruits stay in the other lists.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Keeps whether the dialog is open in its own state.
function StatefulDeleteDialog(): ReactNode {
  const [open, setOpen] = useState(false);
  return <DeleteDialog open={open} onOpenChange={setOpen} />;
}

// Keeps whether the dialog is open in the args, so that the panel shows it.
function AlertDialogPlayground(args: ComponentProps<typeof AlertDialog>): ReactElement {
  const writeBack = useWriteBack<typeof args>();
  return <DeleteDialog {...args} open={args.open ?? false} onOpenChange={writeBack('open')} />;
}

// Starts closed. The trigger and the Open control in the panel both open it.
export const Playground: Story = {
  args: { open: false },
  render: AlertDialogPlayground,
};

// Opened from its trigger, and closed by its action.
export const OpensFromTriggerAndClosesOnDelete: Story = {
  render: () => <StatefulDeleteDialog />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete the list' }));
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete the list?' });
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(dialog).toBeVisible();
    });
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(async () => {
      await expect(screen.queryByRole('alertdialog')).toBeNull();
    });
  },
};

// Open from the start, with a media beside its title on a wide screen.
export const OpenWithMedia: Story = {
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          <AlertDialogDescription>
            The list is removed. Its fruits stay in the other lists.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant='destructive'>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

// The small size, open from the start: centered, with its buttons side by side.
export const OpenSmall: Story = {
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent size='sm'>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          <AlertDialogDescription>Its fruits stay in the other lists.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant='destructive'>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

// Content taller than the window: the body scrolls, and the header and the
// footer stay in view.
export const LongContent: Story = {
  render: () => (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete these lists?</AlertDialogTitle>
          <AlertDialogDescription>Their fruits stay in the other lists.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogBody data-testid='body'>
          {Array.from({ length: 60 }, (_unused, index) => (
            <p key={index}>Line {index + 1}</p>
          ))}
        </AlertDialogBody>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant='destructive'>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async () => {
    const content = await screen.findByRole('alertdialog', { name: 'Delete these lists?' });
    const scroller = screen.getByTestId('body');
    await waitFor(async () => {
      await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    });
    scroller.scrollTop = 300;
    await expect(scroller.scrollTop).toBeGreaterThan(0);
    await expect(content.scrollTop).toBe(0);
    const box = content.getBoundingClientRect();
    await expect(
      screen.getByText('Delete these lists?').getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(box.top);
    await expect(
      screen.getByRole('button', { name: 'Delete' }).getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(box.bottom);
  },
};
