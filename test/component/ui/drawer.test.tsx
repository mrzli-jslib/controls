import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerSwipeHandle,
  DrawerTitle,
  DrawerTrigger,
  type DrawerProps,
} from '../../../src/ui/drawer';

function FiltersDrawer() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant='outline' />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>Shown in the list.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant='outline' />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

interface OpenDrawerProps extends Omit<DrawerProps, 'open' | 'children'> {
  readonly className?: string;
  readonly headerClassName?: string;
}

// An open drawer, with a header and a footer.
function OpenDrawer({ className, headerClassName, ...props }: OpenDrawerProps) {
  return (
    <Drawer open {...props}>
      <DrawerContent className={className} data-testid='popup'>
        <DrawerHeader className={headerClassName} data-testid='header'>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <DrawerFooter data-testid='footer'>
          <Button>Apply</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

// The first element of a part, by its data-slot, in the drawer's portal,
// which is outside the rendered container.
function slot(name: string): Element | null {
  return document.querySelector(`[data-slot="${name}"]`);
}

// Where an open drawer stands once it has slid in.
async function settledRect(
  element: Element,
  edge: 'right' | 'bottom',
  at: number,
): Promise<DOMRect> {
  await expect.poll(() => element.getBoundingClientRect()[edge]).toBe(at);
  return element.getBoundingClientRect();
}

describe('drawer', () => {
  describe('Drawer()', () => {
    it('opens from its trigger, named and described by its title and description', async () => {
      const screen = await render(<FiltersDrawer />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      const drawer = screen.getByRole('dialog', { name: 'Filters' });
      await expect.element(drawer).toBeVisible();
      await expect.element(drawer).toHaveAccessibleDescription('Shown in the list.');
    });

    it('opens and closes as open says', async () => {
      const screen = await render(<OpenDrawer />);
      await expect.element(screen.getByRole('dialog', { name: 'Filters' })).toBeVisible();
      await screen.rerender(
        <Drawer open={false}>
          <DrawerContent>
            <DrawerTitle>Filters</DrawerTitle>
          </DrawerContent>
        </Drawer>,
      );
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('has a backdrop when it is modal, as it is with modal left out', async () => {
      await render(<OpenDrawer />);
      await expect.poll(() => slot('drawer-overlay')).not.toBeNull();
    });

    it('has no backdrop when it is not modal', async () => {
      const screen = await render(<OpenDrawer modal={false} />);
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      expect(slot('drawer-overlay')).toBeNull();
    });

    it('shows a swipe handle with showSwipeHandle, hidden from assistive technology', async () => {
      const screen = await render(<OpenDrawer showSwipeHandle />);
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      const handle = slot('drawer-swipe-handle');
      expect(handle?.getAttribute('aria-hidden')).toBe('true');
    });

    it('shows no swipe handle with showSwipeHandle left out', async () => {
      const screen = await render(<OpenDrawer />);
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      expect(slot('drawer-swipe-handle')).toBeNull();
    });
  });

  describe('DrawerTrigger()', () => {
    it('says that it opens a dialog', async () => {
      const screen = await render(<FiltersDrawer />);
      await expect
        .element(screen.getByRole('button', { name: 'Filters' }))
        .toHaveAttribute('aria-haspopup', 'dialog');
    });
  });

  describe('DrawerClose()', () => {
    it('closes the drawer', async () => {
      const screen = await render(<FiltersDrawer />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      await screen.getByRole('button', { name: 'Done' }).click();
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('DrawerContent()', () => {
    it('stands at the bottom, as wide as the page less 8 px at each side, with swipeDirection left out', async () => {
      const screen = await render(<OpenDrawer />);
      const popup = screen.getByTestId('popup').element();
      expect(popup.dataset['swipeDirection']).toBe('down');
      const rect = await settledRect(popup, 'bottom', window.innerHeight - 8);
      expect(rect.left).toBe(8);
      expect(rect.width).toBe(window.innerWidth - 16);
      expect(rect.height).toBeLessThan(window.innerHeight / 2);
    });

    it('stands at the right, three quarters as wide as the page, with swipeDirection right', async () => {
      const screen = await render(<OpenDrawer swipeDirection='right' />);
      const rect = await settledRect(
        screen.getByTestId('popup').element(),
        'right',
        window.innerWidth - 8,
      );
      expect(rect.top).toBe(8);
      expect(rect.width).toBe(window.innerWidth * 0.75);
      expect(rect.height).toBe(window.innerHeight - 16);
    });

    it('takes a width of its caller over its own', async () => {
      const screen = await render(<OpenDrawer swipeDirection='right' className='w-64' />);
      const rect = await settledRect(
        screen.getByTestId('popup').element(),
        'right',
        window.innerWidth - 8,
      );
      expect(rect.width).toBe(256);
    });

    it('takes a height of its caller over its own', async () => {
      const screen = await render(<OpenDrawer className='h-40' />);
      const rect = await settledRect(
        screen.getByTestId('popup').element(),
        'bottom',
        window.innerHeight - 8,
      );
      expect(rect.height).toBe(160);
    });

    it('closes on Esc', async () => {
      const screen = await render(<FiltersDrawer />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      await expect.element(screen.getByRole('dialog')).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('throws outside a Drawer', async () => {
      const call = async () => {
        await render(<DrawerContent />);
      };
      await expect(call()).rejects.toThrow(
        new Error('DrawerContent must be placed within a Drawer'),
      );
    });
  });

  describe('DrawerHeader()', () => {
    it('centers its text in a drawer at the bottom', async () => {
      const screen = await render(<OpenDrawer />);
      expect(getComputedStyle(screen.getByTestId('header').element()).textAlign).toBe('center');
    });

    it('aligns its text to the start in a drawer at the right', async () => {
      const screen = await render(<OpenDrawer swipeDirection='right' />);
      expect(getComputedStyle(screen.getByTestId('header').element()).textAlign).toBe('start');
    });

    it('takes an alignment of its caller over the centering in a drawer at the bottom', async () => {
      const screen = await render(<OpenDrawer headerClassName='text-left' />);
      expect(getComputedStyle(screen.getByTestId('header').element()).textAlign).toBe('left');
    });

    it('has a padding of 12 px, but none below', async () => {
      const screen = await render(<OpenDrawer />);
      const style = getComputedStyle(screen.getByTestId('header').element());
      expect(style.paddingTop).toBe('12px');
      expect(style.paddingLeft).toBe('12px');
      expect(style.paddingBottom).toBe('0px');
    });
  });

  describe('DrawerFooter()', () => {
    it('stands at the end of the drawer, with a padding of 12 px, but none above', async () => {
      const screen = await render(<OpenDrawer swipeDirection='right' />);
      const popup = await settledRect(
        screen.getByTestId('popup').element(),
        'right',
        window.innerWidth - 8,
      );
      const footer = screen.getByTestId('footer').element();
      // The popup's border is 1 px.
      expect(footer.getBoundingClientRect().bottom).toBe(popup.bottom - 1);
      expect(getComputedStyle(footer).paddingBottom).toBe('12px');
      expect(getComputedStyle(footer).paddingTop).toBe('0px');
    });
  });

  describe('DrawerSwipeHandle()', () => {
    it('is hidden from assistive technology', async () => {
      const screen = await render(<DrawerSwipeHandle data-testid='handle' />);
      await expect.element(screen.getByTestId('handle')).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('DrawerTitle()', () => {
    it('names the drawer', async () => {
      const screen = await render(<OpenDrawer />);
      await expect.element(screen.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    });
  });

  describe('DrawerDescription()', () => {
    it('describes the drawer', async () => {
      const screen = await render(
        <Drawer open>
          <DrawerContent>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>In the list.</DrawerDescription>
          </DrawerContent>
        </Drawer>,
      );
      await expect.element(screen.getByRole('dialog')).toHaveAccessibleDescription('In the list.');
    });
  });

  describe('DrawerPortal()', () => {
    it('moves its content to the end of the document', async () => {
      const screen = await render(
        <Drawer open>
          <DrawerPortal>
            <DrawerOverlay data-testid='backdrop' />
          </DrawerPortal>
        </Drawer>,
      );
      const backdrop = screen.getByTestId('backdrop');
      await expect.element(backdrop).toBeInTheDocument();
      expect(screen.container.contains(backdrop.element())).toBe(false);
    });
  });

  describe('DrawerOverlay()', () => {
    it('puts a backdrop over the page', async () => {
      const screen = await render(
        <Drawer open>
          <DrawerPortal>
            <DrawerOverlay data-testid='backdrop' />
          </DrawerPortal>
        </Drawer>,
      );
      const backdrop = screen.getByTestId('backdrop');
      await expect.element(backdrop).toBeVisible();
      await expect.element(backdrop).toHaveStyle({ position: 'fixed' });
    });
  });
});
