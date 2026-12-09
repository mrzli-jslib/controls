import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../../../src/ui/sheet';
import { SHEET_SIDES, type SheetSide } from '../../../src/ui/sheet-sides';
import { themeColor } from '../theme-color';

// Vitest's browser page is 414 px wide, narrower than Tailwind's sm
// breakpoint, 640 px. A test of a wider screen widens it, and this puts it
// back.
afterEach(async () => {
  await page.viewport(414, 896);
});

interface SettingsSheetProps {
  readonly showCloseButton?: boolean;
}

function SettingsSheet({ showCloseButton }: SettingsSheetProps) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant='outline' />}>Settings</SheetTrigger>
      <SheetContent showCloseButton={showCloseButton}>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>They apply to every list.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button variant='outline' />}>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// An open sheet at a side of the page.
function OpenSheet({
  side,
  className,
}: {
  readonly side?: SheetSide;
  readonly className?: string;
}) {
  return (
    <Sheet open>
      <SheetContent side={side} className={className} data-testid='content'>
        <SheetHeader data-testid='header'>
          <SheetTitle>Settings</SheetTitle>
        </SheetHeader>
        <SheetFooter data-testid='footer'>
          <Button>Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

// Where an open sheet stands once it has slid in.
async function settledRect(element: Element, edge: 'left' | 'top', at: number): Promise<DOMRect> {
  await expect.poll(() => element.getBoundingClientRect()[edge]).toBe(at);
  return element.getBoundingClientRect();
}

describe('sheet', () => {
  describe('Sheet()', () => {
    it('opens from its trigger, named and described by its title and description', async () => {
      const screen = await render(<SettingsSheet />);
      await screen.getByRole('button', { name: 'Settings' }).click();
      const sheet = screen.getByRole('dialog', { name: 'Settings' });
      await expect.element(sheet).toBeVisible();
      await expect.element(sheet).toHaveAccessibleDescription('They apply to every list.');
    });

    it('opens and closes as open says', async () => {
      const screen = await render(<OpenSheet />);
      await expect.element(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
      await screen.rerender(
        <Sheet open={false}>
          <SheetContent>
            <SheetTitle>Settings</SheetTitle>
          </SheetContent>
        </Sheet>,
      );
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('SheetTrigger()', () => {
    it('says that it opens a dialog', async () => {
      const screen = await render(<SettingsSheet />);
      await expect
        .element(screen.getByRole('button', { name: 'Settings' }))
        .toHaveAttribute('aria-haspopup', 'dialog');
    });
  });

  describe('SheetClose()', () => {
    it('closes the sheet', async () => {
      const screen = await render(<SettingsSheet />);
      await screen.getByRole('button', { name: 'Settings' }).click();
      await screen.getByRole('button', { name: 'Done' }).click();
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('SheetContent()', () => {
    it('stands at the right, as tall as the page and three quarters as wide, with the side left out', async () => {
      const screen = await render(<OpenSheet />);
      const content = screen.getByTestId('content').element();
      expect(content.dataset['side']).toBe('right');
      const rect = await settledRect(content, 'left', window.innerWidth * 0.25);
      expect(rect.right).toBe(window.innerWidth);
      expect(rect.top).toBe(0);
      expect(rect.height).toBe(window.innerHeight);
    });

    it('stands at the left, as tall as the page and three quarters as wide', async () => {
      const screen = await render(<OpenSheet side='left' />);
      const rect = await settledRect(screen.getByTestId('content').element(), 'left', 0);
      expect(rect.width).toBe(window.innerWidth * 0.75);
      expect(rect.height).toBe(window.innerHeight);
    });

    it('stands at the top, as wide as the page and as tall as its content', async () => {
      const screen = await render(<OpenSheet side='top' />);
      const content = screen.getByTestId('content').element();
      const rect = await settledRect(content, 'top', 0);
      expect(rect.width).toBe(window.innerWidth);
      expect(rect.height).toBeLessThan(window.innerHeight / 2);
    });

    it('stands at the bottom, as wide as the page and as tall as its content', async () => {
      const screen = await render(<OpenSheet side='bottom' />);
      const content = screen.getByTestId('content').element();
      await expect.poll(() => content.getBoundingClientRect().bottom).toBe(window.innerHeight);
      const rect = content.getBoundingClientRect();
      expect(rect.left).toBe(0);
      expect(rect.width).toBe(window.innerWidth);
      expect(rect.height).toBeLessThan(window.innerHeight / 2);
    });

    it('is at most 384 px wide at the right on a screen at least 640 px wide', async () => {
      await page.viewport(800, 600);
      const screen = await render(<OpenSheet />);
      const rect = await settledRect(screen.getByTestId('content').element(), 'left', 800 - 384);
      expect(rect.width).toBe(384);
    });

    it('takes a width of its caller over the one of its side', async () => {
      const screen = await render(<OpenSheet side='left' className='w-64' />);
      const rect = await settledRect(screen.getByTestId('content').element(), 'left', 0);
      expect(rect.width).toBe(256);
    });

    it('has a border in the theme color on the side toward the page', async () => {
      const screen = await render(<OpenSheet side='left' />);
      const style = getComputedStyle(screen.getByTestId('content').element());
      expect(style.borderRightWidth).toBe('1px');
      expect(style.borderRightColor).toBe(themeColor('--border'));
      expect(style.borderLeftWidth).toBe('0px');
    });

    it('has a close button in its corner, which closes it', async () => {
      const screen = await render(<SettingsSheet />);
      await screen.getByRole('button', { name: 'Settings' }).click();
      await screen.getByRole('button', { name: 'Close', exact: true }).click();
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('has no close button with showCloseButton false', async () => {
      const screen = await render(<SettingsSheet showCloseButton={false} />);
      await screen.getByRole('button', { name: 'Settings' }).click();
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      await expect
        .element(screen.getByRole('button', { name: 'Close', exact: true }))
        .not.toBeInTheDocument();
    });

    it('closes on Esc', async () => {
      const screen = await render(<SettingsSheet />);
      await screen.getByRole('button', { name: 'Settings' }).click();
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('puts a backdrop over the page', async () => {
      await render(<OpenSheet />);
      const backdrop = document.querySelector('[data-slot="sheet-overlay"]');
      if (backdrop === null) {
        throw new Error('no backdrop');
      }
      const rect = backdrop.getBoundingClientRect();
      expect(getComputedStyle(backdrop).position).toBe('fixed');
      expect(rect.width).toBe(window.innerWidth);
      expect(rect.height).toBe(window.innerHeight);
    });
  });

  describe('SheetHeader()', () => {
    it('has a padding of 12 px', async () => {
      const screen = await render(<OpenSheet />);
      expect(getComputedStyle(screen.getByTestId('header').element()).padding).toBe('12px');
    });
  });

  describe('SheetFooter()', () => {
    it('stands at the end of the sheet', async () => {
      const screen = await render(<OpenSheet side='left' />);
      const content = await settledRect(screen.getByTestId('content').element(), 'left', 0);
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(footer.bottom).toBe(content.bottom);
    });
  });

  describe('SheetTitle()', () => {
    it('names the sheet', async () => {
      const screen = await render(<OpenSheet />);
      await expect.element(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    });
  });

  describe('SheetDescription()', () => {
    it('describes the sheet', async () => {
      const screen = await render(
        <Sheet open>
          <SheetContent>
            <SheetTitle>Settings</SheetTitle>
            <SheetDescription>For every list.</SheetDescription>
          </SheetContent>
        </Sheet>,
      );
      await expect
        .element(screen.getByRole('dialog'))
        .toHaveAccessibleDescription('For every list.');
    });
  });

  // A sheet with lines that are taller than the window. With `wrapped`, a
  // <div> holds its header, its body and its footer.
  function LongSheet({
    side,
    className,
    body,
    wrapped = false,
  }: {
    readonly side: SheetSide;
    readonly className?: string;
    readonly body: boolean;
    readonly wrapped?: boolean;
  }) {
    const lines = Array.from({ length: 60 }, (_unused, index) => (
      <p key={index}>Line {index + 1}</p>
    ));
    const parts = (
      <>
        <SheetHeader data-testid='header'>
          <SheetTitle>Settings</SheetTitle>
        </SheetHeader>
        {body ? <SheetBody data-testid='body'>{lines}</SheetBody> : lines}
        <SheetFooter data-testid='footer'>
          <Button>Save</Button>
        </SheetFooter>
      </>
    );
    return (
      <Sheet open>
        <SheetContent side={side} className={className} data-testid='content'>
          {wrapped ? <div data-testid='wrapper'>{parts}</div> : parts}
        </SheetContent>
      </Sheet>
    );
  }

  // The rem in pixels.
  function rem(): number {
    return parseFloat(getComputedStyle(document.documentElement).fontSize);
  }

  // Where each side's sheet stands once it has slid in.
  const settled = {
    top: (content: Element) => settledRect(content, 'top', 0),
    right: (content: Element) => settledRect(content, 'left', window.innerWidth * 0.25),
    bottom: (content: Element) => settledRect(content, 'top', 2 * rem()),
    left: (content: Element) => settledRect(content, 'left', 0),
  } as const satisfies Record<SheetSide, (content: Element) => Promise<DOMRect>>;

  describe('SheetContent() height', () => {
    it('makes a sheet at the top at most as tall as the window less 2 rem', async () => {
      const screen = await render(<LongSheet side='top' body />);
      const rect = await settled.top(screen.getByTestId('content').element());
      expect(rect.height).toBe(window.innerHeight - 2 * rem());
    });

    it('takes another maximum height for a sheet at the bottom from a class', async () => {
      const screen = await render(<LongSheet side='bottom' body className='max-h-[300px]' />);
      const content = screen.getByTestId('content').element();
      const rect = await settledRect(content, 'top', window.innerHeight - 300);
      expect(rect.height).toBe(300);
    });

    it('lets a sheet without a body scroll as a whole', async () => {
      const screen = await render(<LongSheet side='bottom' body={false} />);
      const content = screen.getByTestId('content').element();
      await settled.bottom(content);
      await expect.poll(() => content.scrollHeight > content.clientHeight).toBe(true);
      content.scrollTop = content.scrollHeight;
      const box = content.getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(footer.bottom).toBeLessThanOrEqual(box.bottom);
    });

    it('scrolls as a whole with its body inside another element', async () => {
      const screen = await render(<LongSheet side='bottom' body wrapped />);
      const content = screen.getByTestId('content').element();
      const body = screen.getByTestId('body').element();
      await settled.bottom(content);
      await expect.poll(() => content.scrollHeight > content.clientHeight).toBe(true);
      expect(body.scrollHeight).toBe(body.clientHeight);
      content.scrollTop = content.scrollHeight;
      const box = content.getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(footer.bottom).toBeLessThanOrEqual(box.bottom);
    });
  });

  describe('SheetBody()', () => {
    it.each(SHEET_SIDES)(
      'scrolls at the %s while the header, the footer and the close button stay in view',
      async (side) => {
        const screen = await render(<LongSheet side={side} body />);
        const content = screen.getByTestId('content').element();
        const body = screen.getByTestId('body').element();
        await settled[side](content);
        await expect.poll(() => body.scrollHeight > body.clientHeight).toBe(true);
        body.scrollTop = 200;
        expect(body.scrollTop).toBeGreaterThan(0);
        expect(content.scrollTop).toBe(0);
        const box = content.getBoundingClientRect();
        const header = screen.getByTestId('header').element().getBoundingClientRect();
        const footer = screen.getByTestId('footer').element().getBoundingClientRect();
        expect(header.top).toBeGreaterThanOrEqual(box.top);
        expect(footer.bottom).toBeLessThanOrEqual(box.bottom);
        await expect
          .element(screen.getByRole('button', { name: 'Close', exact: true }))
          .toBeVisible();
      },
    );
  });
});
