import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '../../../src/ui/dialog';

interface RenameDialogProps {
  readonly showCloseButton?: boolean;
  readonly showFooterClose?: boolean;
}

function RenameDialog({ showCloseButton, showFooterClose }: RenameDialogProps) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant='outline' />}>Rename</DialogTrigger>
      <DialogContent showCloseButton={showCloseButton}>
        <DialogHeader>
          <DialogTitle>Rename the list</DialogTitle>
          <DialogDescription>The name shows in the menu.</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton={showFooterClose}>
          <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

describe('dialog', () => {
  describe('Dialog()', () => {
    it('opens from its trigger, named and described by its title and description', async () => {
      const screen = await render(<RenameDialog />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      const dialog = screen.getByRole('dialog', { name: 'Rename the list' });
      await expect.element(dialog).toBeVisible();
      await expect.element(dialog).toHaveAccessibleDescription('The name shows in the menu.');
    });

    it('opens and closes as open says', async () => {
      const screen = await render(
        <Dialog open>
          <DialogContent>
            <DialogTitle>Saved</DialogTitle>
          </DialogContent>
        </Dialog>,
      );
      await expect.element(screen.getByRole('dialog', { name: 'Saved' })).toBeVisible();
      await screen.rerender(
        <Dialog open={false}>
          <DialogContent>
            <DialogTitle>Saved</DialogTitle>
          </DialogContent>
        </Dialog>,
      );
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('DialogClose()', () => {
    it('closes the dialog', async () => {
      const screen = await render(<RenameDialog />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      await screen.getByRole('button', { name: 'Cancel' }).click();
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('DialogContent()', () => {
    it('has a close button in its corner, which closes it', async () => {
      const screen = await render(<RenameDialog />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      await screen.getByRole('button', { name: 'Close', exact: true }).click();
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('has no close button with showCloseButton false', async () => {
      const screen = await render(<RenameDialog showCloseButton={false} />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      await expect
        .element(screen.getByRole('button', { name: 'Close', exact: true }))
        .not.toBeInTheDocument();
    });

    it('closes on Esc', async () => {
      const screen = await render(<RenameDialog />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });

    // The animation classes come from tw-animate-css, which the theme imports.
    it('animates in while it opens', async () => {
      const screen = await render(
        <Dialog open>
          <DialogContent>
            <DialogTitle>Saved</DialogTitle>
          </DialogContent>
        </Dialog>,
      );
      const dialog = screen.getByRole('dialog', { name: 'Saved' }).element();
      await expect.poll(() => getComputedStyle(dialog).animationName).toBe('enter');
    });
  });

  describe('DialogFooter()', () => {
    it('adds a Close button with showCloseButton', async () => {
      const screen = await render(<RenameDialog showCloseButton={false} showFooterClose />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      await screen.getByRole('button', { name: 'Close', exact: true }).click();
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('DialogHeader()', () => {
    it('holds the title and the description', async () => {
      const screen = await render(<RenameDialog />);
      await screen.getByRole('button', { name: 'Rename' }).click();
      await expect.element(screen.getByText('Rename the list')).toBeVisible();
      await expect.element(screen.getByText('The name shows in the menu.')).toBeVisible();
    });
  });

  describe('DialogTitle()', () => {
    it('names the dialog', async () => {
      const screen = await render(
        <Dialog open>
          <DialogContent>
            <DialogTitle>Saved</DialogTitle>
          </DialogContent>
        </Dialog>,
      );
      await expect.element(screen.getByRole('dialog', { name: 'Saved' })).toBeVisible();
    });
  });

  describe('DialogDescription()', () => {
    it('describes the dialog', async () => {
      const screen = await render(
        <Dialog open>
          <DialogContent>
            <DialogTitle>Saved</DialogTitle>
            <DialogDescription>On the disk.</DialogDescription>
          </DialogContent>
        </Dialog>,
      );
      await expect.element(screen.getByRole('dialog')).toHaveAccessibleDescription('On the disk.');
    });
  });

  describe('DialogTrigger()', () => {
    it('says that it opens a dialog', async () => {
      const screen = await render(<RenameDialog />);
      await expect
        .element(screen.getByRole('button', { name: 'Rename' }))
        .toHaveAttribute('aria-haspopup', 'dialog');
    });
  });

  describe('DialogPortal()', () => {
    it('moves its content to the end of the document', async () => {
      const screen = await render(
        <Dialog open>
          <DialogPortal>
            <DialogOverlay data-testid='backdrop' />
          </DialogPortal>
        </Dialog>,
      );
      const backdrop = screen.getByTestId('backdrop');
      await expect.element(backdrop).toBeInTheDocument();
      expect(screen.container.contains(backdrop.element())).toBe(false);
    });
  });

  describe('DialogOverlay()', () => {
    it('puts a backdrop over the page', async () => {
      const screen = await render(
        <Dialog open>
          <DialogPortal>
            <DialogOverlay data-testid='backdrop' />
          </DialogPortal>
        </Dialog>,
      );
      const backdrop = screen.getByTestId('backdrop');
      await expect.element(backdrop).toBeVisible();
      await expect.element(backdrop).toHaveStyle({ position: 'fixed' });
    });
  });

  describe('DialogContent() height', () => {
    // A dialog with lines that are taller than the window.
    function LongDialog({
      className,
      body,
    }: {
      readonly className?: string;
      readonly body: boolean;
    }) {
      const lines = Array.from({ length: 60 }, (_unused, index) => (
        <p key={index}>Line {index + 1}</p>
      ));
      return (
        <Dialog open>
          <DialogContent className={className} data-testid='content'>
            <DialogHeader data-testid='header'>
              <DialogTitle>Terms</DialogTitle>
            </DialogHeader>
            {body ? <DialogBody data-testid='body'>{lines}</DialogBody> : lines}
            <DialogFooter data-testid='footer'>
              <Button>Accept</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    }

    it('is at most as tall as the window less 1 rem above and below', async () => {
      const screen = await render(<LongDialog body />);
      const content = screen.getByTestId('content').element();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      await expect
        .poll(() => content.getBoundingClientRect().height)
        .toBe(window.innerHeight - 2 * rem);
    });

    it('takes another maximum height from a class', async () => {
      const screen = await render(<LongDialog body className='max-h-[300px]' />);
      const content = screen.getByTestId('content').element();
      await expect.poll(() => content.getBoundingClientRect().height).toBe(300);
    });

    it('scrolls its body while the header and the footer stay in view', async () => {
      const screen = await render(<LongDialog body />);
      const content = screen.getByTestId('content').element();
      const body = screen.getByTestId('body').element();
      await expect.poll(() => body.scrollHeight > body.clientHeight).toBe(true);
      body.scrollTop = 200;
      expect(body.scrollTop).toBeGreaterThan(0);
      expect(content.scrollTop).toBe(0);
      const box = content.getBoundingClientRect();
      const header = screen.getByTestId('header').element().getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(header.top).toBeGreaterThanOrEqual(box.top);
      expect(footer.bottom).toBeLessThanOrEqual(box.bottom);
    });

    it('scrolls as a whole without a body', async () => {
      const screen = await render(<LongDialog body={false} />);
      const content = screen.getByTestId('content').element();
      await expect.poll(() => content.scrollHeight > content.clientHeight).toBe(true);
      expect(getComputedStyle(content).overflowY).toBe('auto');
      content.scrollTop = 200;
      expect(content.scrollTop).toBeGreaterThan(0);
    });
  });
});
