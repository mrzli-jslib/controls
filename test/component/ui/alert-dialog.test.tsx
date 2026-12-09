import { Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  type AlertDialogContentProps,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../../../src/ui/alert-dialog';
import type { AlertDialogSize } from '../../../src/ui/alert-dialog-sizes';
import { Button } from '../../../src/ui/button';
import type { ButtonVariant } from '../../../src/ui/button-variants';

// Vitest's browser page is 414 px wide, narrower than Tailwind's sm
// breakpoint, 640 px. A test of a wider screen widens it, and this puts it
// back.
afterEach(async () => {
  await page.viewport(414, 896);
});

interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

// Where an element is laid out in the popup, before the popup's zoom as it
// opens, which scales its bounding rectangle.
function box(element: Element): Box {
  if (!(element instanceof HTMLElement)) {
    throw new Error('not an HTML element');
  }
  const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = element;
  return { left, top, right: left + width, bottom: top + height, width, height };
}

interface DeleteDialogProps {
  readonly size?: AlertDialogSize;
  readonly onDelete?: () => void;
}

function DeleteDialog({ size, onDelete }: DeleteDialogProps) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant='destructive' />}>Delete</AlertDialogTrigger>
      <AlertDialogContent size={size} data-testid='content'>
        <AlertDialogHeader data-testid='header'>
          <AlertDialogMedia data-testid='media'>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          <AlertDialogDescription>Its fruits stay in the other lists.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter data-testid='footer'>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant='destructive' onClick={onDelete}>
            Delete it
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// A dialog open from the start, with a footer of two buttons.
function OpenDialog({ size }: { readonly size?: AlertDialogSize }) {
  return (
    <AlertDialog open>
      <AlertDialogContent size={size} data-testid='content'>
        <AlertDialogHeader data-testid='header'>
          <AlertDialogMedia data-testid='media'>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete the list?</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogFooter data-testid='footer'>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Delete it</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

describe('alert-dialog', () => {
  describe('AlertDialog()', () => {
    it('opens from its trigger as an alert dialog, named and described by its title and description', async () => {
      const screen = await render(<DeleteDialog />);
      await screen.getByRole('button', { name: 'Delete' }).click();
      const dialog = screen.getByRole('alertdialog', { name: 'Delete the list?' });
      await expect.element(dialog).toBeVisible();
      await expect
        .element(dialog)
        .toHaveAccessibleDescription('Its fruits stay in the other lists.');
    });

    it('opens and closes as open says', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          </AlertDialogContent>
        </AlertDialog>,
      );
      await expect.element(screen.getByRole('alertdialog')).toBeVisible();
      await screen.rerender(
        <AlertDialog open={false}>
          <AlertDialogContent>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          </AlertDialogContent>
        </AlertDialog>,
      );
      await expect.element(screen.getByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  describe('AlertDialogTrigger()', () => {
    it('says that it opens a dialog', async () => {
      const screen = await render(<DeleteDialog />);
      await expect
        .element(screen.getByRole('button', { name: 'Delete' }))
        .toHaveAttribute('aria-haspopup', 'dialog');
    });
  });

  describe('AlertDialogContent()', () => {
    describe('sizes', () => {
      interface Example {
        readonly description: string;
        readonly size: AlertDialogSize | undefined;
        readonly expected: number;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'is 320 px wide with the size left out', size: undefined, expected: 320 },
        { description: 'is 320 px wide with the default size', size: 'default', expected: 320 },
        { description: 'is 256 px wide with the sm size', size: 'sm', expected: 256 },
      ];
      for (const { description, size, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(<OpenDialog size={size} />);
          const content = screen.getByTestId('content').element();
          expect(content.dataset['size']).toBe(size ?? 'default');
          expect(box(content).width).toBe(expected);
        });
      }
    });

    it('is 384 px wide on a screen at least 640 px wide', async () => {
      await page.viewport(800, 600);
      const screen = await render(<OpenDialog />);
      expect(box(screen.getByTestId('content').element()).width).toBe(384);
    });

    it('takes a width of its caller over the one of its size', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent size='sm' className='max-w-80' data-testid='content'>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
          </AlertDialogContent>
        </AlertDialog>,
      );
      expect(box(screen.getByTestId('content').element()).width).toBe(320);
    });

    // The animation classes come from tw-animate-css, which the theme imports.
    it('animates in while it opens', async () => {
      const screen = await render(<OpenDialog />);
      const content = screen.getByTestId('content').element();
      await expect.poll(() => getComputedStyle(content).animationName).toBe('enter');
    });
  });

  describe('AlertDialogHeader()', () => {
    it('centers its text on a narrow screen', async () => {
      const screen = await render(<OpenDialog />);
      expect(getComputedStyle(screen.getByTestId('header').element()).textAlign).toBe('center');
    });

    it('puts its media beside the title in a default alert dialog on a wider screen', async () => {
      await page.viewport(800, 600);
      const screen = await render(<OpenDialog />);
      const header = screen.getByTestId('header').element();
      const media = box(screen.getByTestId('media').element());
      const title = box(screen.getByText('Delete the list?').element());
      expect(getComputedStyle(header).textAlign).toBe('left');
      // 12 px apart.
      expect(title.left).toBe(media.right + 12);
      expect(title.top).toBe(media.top);
    });

    it('keeps its media above the title in an sm alert dialog on a wider screen', async () => {
      await page.viewport(800, 600);
      const screen = await render(<OpenDialog size='sm' />);
      const header = screen.getByTestId('header').element();
      const media = box(screen.getByTestId('media').element());
      const title = box(screen.getByText('Delete the list?').element());
      expect(getComputedStyle(header).textAlign).toBe('center');
      expect(title.top).toBeGreaterThanOrEqual(media.bottom);
    });

    it('takes a text alignment of its caller over the one of its size', async () => {
      await page.viewport(800, 600);
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogHeader className='sm:text-center' data-testid='header'>
              <AlertDialogTitle>Delete the list?</AlertDialogTitle>
            </AlertDialogHeader>
          </AlertDialogContent>
        </AlertDialog>,
      );
      expect(getComputedStyle(screen.getByTestId('header').element()).textAlign).toBe('center');
    });
  });

  describe('AlertDialogFooter()', () => {
    it('stacks its buttons, the last on top, on a narrow screen', async () => {
      const screen = await render(<OpenDialog />);
      const cancel = box(screen.getByRole('button', { name: 'Cancel' }).element());
      const action = box(screen.getByRole('button', { name: 'Delete it' }).element());
      expect(cancel.top).toBeGreaterThan(action.top);
    });

    it('puts its buttons side by side, as wide as each other, in an sm alert dialog', async () => {
      const screen = await render(<OpenDialog size='sm' />);
      const cancel = box(screen.getByRole('button', { name: 'Cancel' }).element());
      const action = box(screen.getByRole('button', { name: 'Delete it' }).element());
      expect(cancel.top).toBe(action.top);
      expect(cancel.width).toBe(action.width);
      expect(cancel.right).toBeLessThanOrEqual(action.left);
    });

    it('takes a display of its caller over the grid of an sm alert dialog', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent size='sm'>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
            <AlertDialogFooter className='flex' data-testid='footer'>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>,
      );
      expect(getComputedStyle(screen.getByTestId('footer').element()).display).toBe('flex');
    });
  });

  describe('AlertDialogMedia()', () => {
    it('is a 32 px square', async () => {
      const screen = await render(<OpenDialog />);
      const media = box(screen.getByTestId('media').element());
      expect(media.width).toBe(32);
      expect(media.height).toBe(32);
    });
  });

  describe('AlertDialogTitle()', () => {
    it('names the alert dialog', async () => {
      const screen = await render(<OpenDialog />);
      await expect
        .element(screen.getByRole('alertdialog', { name: 'Delete the list?' }))
        .toBeVisible();
    });
  });

  describe('AlertDialogDescription()', () => {
    it('describes the alert dialog', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
            <AlertDialogDescription>Its fruits stay.</AlertDialogDescription>
          </AlertDialogContent>
        </AlertDialog>,
      );
      await expect
        .element(screen.getByRole('alertdialog'))
        .toHaveAccessibleDescription('Its fruits stay.');
    });
  });

  describe('AlertDialogAction()', () => {
    it('runs its onClick and leaves the dialog open', async () => {
      const onDelete = vi.fn<() => void>();
      const screen = await render(<DeleteDialog onDelete={onDelete} />);
      await screen.getByRole('button', { name: 'Delete' }).click();
      await screen.getByRole('button', { name: 'Delete it' }).click();
      expect(onDelete).toHaveBeenCalledOnce();
      await expect.element(screen.getByRole('alertdialog')).toBeVisible();
    });

    it('closes a dialog whose open its onClick sets to false', async () => {
      function Controlled() {
        const [open, setOpen] = useState(true);
        return (
          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogContent>
              <AlertDialogTitle>Delete the list?</AlertDialogTitle>
              <AlertDialogAction onClick={() => setOpen(false)}>Delete it</AlertDialogAction>
            </AlertDialogContent>
          </AlertDialog>
        );
      }
      const screen = await render(<Controlled />);
      await screen.getByRole('button', { name: 'Delete it' }).click();
      await expect.element(screen.getByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('throws for a variant that is not one of BUTTON_VARIANTS', async () => {
      const call = async () => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        await render(<AlertDialogAction variant={'loud' as ButtonVariant}>A</AlertDialogAction>);
      };
      await expect(call()).rejects.toThrow(
        new Error(
          `'options.variant' must be one of default, outline, secondary, ghost, destructive, link, got "loud"`,
        ),
      );
    });
  });

  describe('AlertDialogCancel()', () => {
    it('closes the dialog', async () => {
      const screen = await render(<DeleteDialog />);
      await screen.getByRole('button', { name: 'Delete' }).click();
      await screen.getByRole('button', { name: 'Cancel' }).click();
      await expect.element(screen.getByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('is an outlined button with the look left out, and takes the look of its variant', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogCancel variant='destructive'>Discard</AlertDialogCancel>
          </AlertDialogContent>
        </AlertDialog>,
      );
      const cancel = screen.getByRole('button', { name: 'Cancel' }).element();
      const discard = screen.getByRole('button', { name: 'Discard' }).element();
      expect(getComputedStyle(cancel).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(getComputedStyle(discard).borderTopColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('takes the classes of its caller', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogContent>
            <AlertDialogTitle>Delete the list?</AlertDialogTitle>
            <AlertDialogCancel className='w-40'>Cancel</AlertDialogCancel>
          </AlertDialogContent>
        </AlertDialog>,
      );
      expect(box(screen.getByRole('button', { name: 'Cancel' }).element()).width).toBe(160);
    });

    it('throws for a size that is not one of BUTTON_SIZES', async () => {
      const call = async () => {
        await render(
          <AlertDialog open>
            <AlertDialogContent>
              <AlertDialogTitle>Delete the list?</AlertDialogTitle>
              {/* oxlint-disable-next-line typescript/no-unsafe-type-assertion */}
              <AlertDialogCancel size={'huge' as 'sm'}>Cancel</AlertDialogCancel>
            </AlertDialogContent>
          </AlertDialog>,
        );
      };
      await expect(call()).rejects.toThrow(
        new Error(
          `'options.size' must be one of default, xs, sm, lg, icon, icon-xs, icon-sm, icon-lg, got "huge"`,
        ),
      );
    });
  });

  describe('AlertDialogPortal()', () => {
    it('moves its content to the end of the document', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogPortal>
            <AlertDialogOverlay data-testid='backdrop' />
          </AlertDialogPortal>
        </AlertDialog>,
      );
      const backdrop = screen.getByTestId('backdrop');
      await expect.element(backdrop).toBeInTheDocument();
      expect(screen.container.contains(backdrop.element())).toBe(false);
    });
  });

  describe('AlertDialogOverlay()', () => {
    it('puts a backdrop over the page', async () => {
      const screen = await render(
        <AlertDialog open>
          <AlertDialogPortal>
            <AlertDialogOverlay data-testid='backdrop' />
          </AlertDialogPortal>
        </AlertDialog>,
      );
      const backdrop = screen.getByTestId('backdrop');
      await expect.element(backdrop).toBeVisible();
      await expect.element(backdrop).toHaveStyle({ position: 'fixed' });
    });
  });

  describe('AlertDialogContent() height', () => {
    // An alert dialog with lines that are taller than the window.
    // With `wrapped`, a <div> holds its header, its body and its footer.
    function LongDialog({
      className,
      body,
      wrapped = false,
      render: renderContent,
    }: {
      readonly className?: string;
      readonly body: boolean;
      readonly wrapped?: boolean;
      readonly render?: AlertDialogContentProps['render'];
    }) {
      const lines = Array.from({ length: 60 }, (_unused, index) => (
        <p key={index}>Line {index + 1}</p>
      ));
      const parts = (
        <>
          <AlertDialogHeader data-testid='header'>
            <AlertDialogTitle>Delete the lists?</AlertDialogTitle>
          </AlertDialogHeader>
          {body ? <AlertDialogBody data-testid='body'>{lines}</AlertDialogBody> : lines}
          <AlertDialogFooter data-testid='footer'>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction type='submit'>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </>
      );
      return (
        <AlertDialog open>
          <AlertDialogContent className={className} render={renderContent} data-testid='content'>
            {wrapped ? <div data-testid='wrapper'>{parts}</div> : parts}
          </AlertDialogContent>
        </AlertDialog>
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
      const frame = content.getBoundingClientRect();
      const header = screen.getByTestId('header').element().getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(header.top).toBeGreaterThanOrEqual(frame.top);
      expect(footer.bottom).toBeLessThanOrEqual(frame.bottom);
    });

    it('scrolls as a whole without a body', async () => {
      const screen = await render(<LongDialog body={false} />);
      const content = screen.getByTestId('content').element();
      await expect.poll(() => content.scrollHeight > content.clientHeight).toBe(true);
      expect(getComputedStyle(content).overflowY).toBe('auto');
      content.scrollTop = 200;
      expect(content.scrollTop).toBeGreaterThan(0);
    });

    it('scrolls as a whole with its body inside another element', async () => {
      const screen = await render(<LongDialog body wrapped />);
      const content = screen.getByTestId('content').element();
      const body = screen.getByTestId('body').element();
      await expect.poll(() => content.scrollHeight > content.clientHeight).toBe(true);
      expect(getComputedStyle(content).overflowY).toBe('auto');
      expect(body.scrollHeight).toBe(body.clientHeight);
      content.scrollTop = content.scrollHeight;
      const frame = content.getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(footer.bottom).toBeLessThanOrEqual(frame.bottom);
    });

    it('scrolls its body in a content rendered as a form', async () => {
      const onSubmit = vi.fn<(event: FormEvent) => void>((event) => {
        event.preventDefault();
      });
      const screen = await render(<LongDialog body render={<form onSubmit={onSubmit} />} />);
      const content = screen.getByTestId('content').element();
      const body = screen.getByTestId('body').element();
      expect(content.tagName).toBe('FORM');
      await expect.poll(() => body.scrollHeight > body.clientHeight).toBe(true);
      body.scrollTop = 200;
      expect(body.scrollTop).toBeGreaterThan(0);
      expect(content.scrollTop).toBe(0);
      const frame = content.getBoundingClientRect();
      const header = screen.getByTestId('header').element().getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(header.top).toBeGreaterThanOrEqual(frame.top);
      expect(footer.bottom).toBeLessThanOrEqual(frame.bottom);
      await screen.getByRole('button', { name: 'Cancel' }).click();
      expect(onSubmit).not.toHaveBeenCalled();
      await screen.getByRole('button', { name: 'Delete' }).click();
      expect(onSubmit).toHaveBeenCalledOnce();
    });
  });
});
