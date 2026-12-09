import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  Input,
  Label,
  SheetBody,
  SHEET_SIDES,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../src';
import type { SheetContentProps } from '../../src';
import { useWriteBack } from '../playground';

// The sheet's props, and the side of the page that its content stands at.
type SheetArgs = ComponentProps<typeof Sheet> & Pick<SheetContentProps, 'side' | 'showCloseButton'>;

const meta: Meta<SheetArgs> = {
  title: 'Overlays/Sheet',
  component: Sheet,
  parameters: { layout: 'fullscreen' },
  argTypes: { side: { control: 'select', options: SHEET_SIDES } },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A sheet of settings, opened from its trigger.
function SettingsSheet({ side, showCloseButton, ...props }: SheetArgs): ReactNode {
  return (
    <Sheet {...props}>
      <SheetTrigger render={<Button variant='outline' className='m-4' />}>Settings</SheetTrigger>
      <SheetContent side={side} showCloseButton={showCloseButton}>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>They apply to every list.</SheetDescription>
        </SheetHeader>
        <div className='flex flex-col gap-1.5 px-3'>
          <Label htmlFor='sheet-name'>Name</Label>
          <Input id='sheet-name' autoComplete='off' defaultValue='Summer' />
        </div>
        <SheetFooter>
          <Button>Save</Button>
          <SheetClose render={<Button variant='outline' />}>Cancel</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// Writes each change of `open` back to the args, so that the panel shows it.
function SheetPlayground(args: SheetArgs): ReactElement {
  const writeBack = useWriteBack<typeof args>();
  return <SettingsSheet {...args} onOpenChange={writeBack('open')} />;
}

// Starts closed. The trigger and the Open control in the panel both open it.
export const Playground: Story = {
  args: { open: false, side: 'right' },
  render: SheetPlayground,
};

// Opened from its trigger, at the right, and closed by its Cancel button.
export const OpensFromTriggerAndClosesOnCancel: Story = {
  render: () => <SettingsSheet />,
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

// Content taller than the window: the body scrolls, and the header, the footer
// and the close button stay in view.
export const LongContent: Story = {
  render: () => (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Terms of use</SheetTitle>
          <SheetDescription>Read them to the end.</SheetDescription>
        </SheetHeader>
        <SheetBody data-testid='body'>
          {Array.from({ length: 60 }, (_unused, index) => (
            <p key={index}>Line {index + 1}</p>
          ))}
        </SheetBody>
        <SheetFooter>
          <Button>Accept</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  play: async () => {
    const content = await screen.findByRole('dialog', { name: 'Terms of use' });
    const scroller = screen.getByTestId('body');
    await waitFor(async () => {
      await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    });
    scroller.scrollTop = 300;
    await expect(scroller.scrollTop).toBeGreaterThan(0);
    await expect(content.scrollTop).toBe(0);
    const box = content.getBoundingClientRect();
    await expect(
      screen.getByText('Terms of use').getBoundingClientRect().top,
    ).toBeGreaterThanOrEqual(box.top);
    await expect(
      screen.getByRole('button', { name: 'Accept' }).getBoundingClientRect().bottom,
    ).toBeLessThanOrEqual(box.bottom);
    await waitFor(async () => {
      await expect(screen.getByRole('button', { name: 'Close' })).toBeVisible();
    });
  },
};
