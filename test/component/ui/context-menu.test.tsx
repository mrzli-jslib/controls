import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '../../../src/ui/context-menu';
import { effectiveOpacity } from '../effective-opacity';
import { themeColor } from '../theme-color';

// No background, as an item has while it is not highlighted.
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

interface ActionsProps {
  readonly onRename?: () => void;
  readonly contentClassName?: string;
}

// A menu of a list's actions, opened by its trigger.
function Actions({ onRename, contentClassName }: ActionsProps) {
  return (
    <div className='p-20'>
      <ContextMenu>
        <ContextMenuTrigger className='h-20 w-40'>Chart</ContextMenuTrigger>
        <ContextMenuContent className={contentClassName} data-testid='content'>
          <ContextMenuGroup>
            <ContextMenuLabel>List</ContextMenuLabel>
            <ContextMenuItem onClick={onRename}>
              Rename
              <ContextMenuShortcut data-testid='shortcut'>F2</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Duplicate</ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator data-testid='separator' />
          <ContextMenuItem variant='destructive'>Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

describe('context-menu', () => {
  describe('ContextMenu()', () => {
    it('opens on a right click on its trigger, and not on a left click', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click();
      await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
      await screen.getByText('Chart').click({ button: 'right' });
      await expect.element(screen.getByRole('menuitem', { name: /Rename/ })).toBeVisible();
    });

    it('runs a clicked item and closes', async () => {
      const onRename = vi.fn<() => void>();
      const screen = await render(<Actions onRename={onRename} />);
      await screen.getByText('Chart').click({ button: 'right' });
      await screen.getByRole('menuitem', { name: /Rename/ }).click();
      expect(onRename).toHaveBeenCalledOnce();
      await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
    });

    it('closes on Escape', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click({ button: 'right' });
      await expect.element(screen.getByRole('menu')).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
    });
  });

  describe('ContextMenuContent()', () => {
    it('stands at the right of the pointer, 4 px below it, at least 128 px wide', async () => {
      const screen = await render(<Actions />);
      const trigger = screen.getByText('Chart');
      // Playwright names the offsets of a click from the element's corner x and y.
      // oxlint-disable-next-line id-length
      await trigger.click({ button: 'right', position: { x: 10, y: 20 } });
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The popup slides in and zooms, so its place settles when the animation
      // ends, within the pixel to which the pointer and its positioner round it.
      await expect
        .poll(() =>
          Math.abs(content.element().getBoundingClientRect().left - (triggerBox.left + 10)),
        )
        .toBeLessThanOrEqual(1);
      await expect
        .poll(() => Math.abs(content.element().getBoundingClientRect().top - (triggerBox.top + 24)))
        .toBeLessThanOrEqual(1);
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(128);
    });

    it('is as wide as its items', async () => {
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent data-testid='content'>
            <ContextMenuItem>
              <span className='inline-block w-60'>Copy the chart as an image</span>
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      // 240 px of text, 8 px of padding at each side of the item and 4 px at
      // each side of the popup.
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(264);
    });

    it('takes a width of its caller', async () => {
      const screen = await render(<Actions contentClassName='w-56' />);
      await screen.getByText('Chart').click({ button: 'right' });
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(224);
    });
  });

  describe('ContextMenuItem()', () => {
    it('is highlighted with the arrow keys, on the accent background', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click({ button: 'right' });
      await expect.element(screen.getByRole('menu')).toBeVisible();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      const duplicate = screen.getByRole('menuitem', { name: 'Duplicate' });
      await expect.element(duplicate).toHaveAttribute('data-highlighted');
      await expect.element(duplicate).toHaveStyle({ backgroundColor: themeColor('--accent') });
      await expect
        .element(screen.getByRole('menuitem', { name: /Rename/ }))
        .toHaveStyle({ backgroundColor: TRANSPARENT });
    });

    it('is in the destructive color with variant destructive', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click({ button: 'right' });
      await expect
        .element(screen.getByRole('menuitem', { name: 'Delete' }))
        .toHaveStyle({ color: themeColor('--destructive') });
    });

    it('takes a color of its caller over that of its look', async () => {
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem variant='destructive' className='text-primary'>
              Delete
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      await expect
        .element(screen.getByRole('menuitem', { name: 'Delete' }))
        .toHaveStyle({ color: themeColor('--primary') });
    });

    it('lines its text up with an icon with inset, and not without it', async () => {
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem inset>Inset</ContextMenuItem>
            <ContextMenuItem inset={false}>Plain</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const inset = screen.getByRole('menuitem', { name: 'Inset' });
      await expect.element(inset).toHaveStyle({ paddingLeft: '30px' });
      await expect.element(inset).toHaveAttribute('data-inset');
      const plain = screen.getByRole('menuitem', { name: 'Plain' });
      await expect.element(plain).toHaveStyle({ paddingLeft: '8px' });
      await expect.element(plain).not.toHaveAttribute('data-inset');
    });

    it('is dimmed and does not run while disabled', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem disabled onClick={onClick}>
              Export
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const item = screen.getByRole('menuitem', { name: 'Export' });
      await expect.element(item).toHaveAttribute('data-disabled');
      // The menu fades in, so the item dims fully once the animation ends.
      await expect.poll(() => effectiveOpacity(item.element())).toBe(0.5);
      await item.click({ force: true });
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('ContextMenuShortcut()', () => {
    it('is muted, and in the accent color while its item is highlighted', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click({ button: 'right' });
      const shortcut = screen.getByTestId('shortcut');
      await expect.element(shortcut).toHaveStyle({ color: themeColor('--muted-foreground') });
      await screen.getByRole('menuitem', { name: /Rename/ }).hover();
      await expect.element(shortcut).toHaveStyle({ color: themeColor('--accent-foreground') });
    });
  });

  describe('ContextMenuLabel()', () => {
    it('names its group', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click({ button: 'right' });
      await expect.element(screen.getByRole('group', { name: 'List' })).toBeVisible();
    });
  });

  describe('ContextMenuSeparator()', () => {
    it('is a line between items', async () => {
      const screen = await render(<Actions />);
      await screen.getByText('Chart').click({ button: 'right' });
      const separator = screen.getByTestId('separator');
      await expect.element(separator).toHaveAttribute('role', 'separator');
      // The menu zooms in, so the line is 1 px tall once the animation ends.
      await expect.poll(() => separator.element().getBoundingClientRect().height).toBe(1);
    });
  });

  describe('ContextMenuCheckboxItem()', () => {
    it('is ticked by a click, with a check mark, and leaves the menu open', async () => {
      const onCheckedChange = vi.fn<(checked: boolean) => void>();
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuCheckboxItem onCheckedChange={onCheckedChange}>
              Volume
            </ContextMenuCheckboxItem>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const item = screen.getByRole('menuitemcheckbox', { name: 'Volume' });
      await expect.element(item).toHaveAttribute('aria-checked', 'false');
      expect(item.element().querySelector('svg')).toBeNull();
      await item.click();
      expect(onCheckedChange.mock.lastCall?.[0]).toBe(true);
      await expect.element(item).toHaveAttribute('aria-checked', 'true');
      await expect.poll(() => item.element().querySelector('svg')).not.toBeNull();
      await expect.element(screen.getByRole('menu')).toBeVisible();
    });
  });

  describe('ContextMenuRadioItem()', () => {
    it('picks its value on a click, with a check mark', async () => {
      const onValueChange = vi.fn<(value: string) => void>();
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuRadioGroup defaultValue='name' onValueChange={onValueChange}>
              <ContextMenuLabel>Sort by</ContextMenuLabel>
              <ContextMenuRadioItem value='name'>Name</ContextMenuRadioItem>
              <ContextMenuRadioItem value='price'>Price</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const name = screen.getByRole('menuitemradio', { name: 'Name' });
      const price = screen.getByRole('menuitemradio', { name: 'Price' });
      await expect.element(name).toHaveAttribute('aria-checked', 'true');
      expect(name.element().querySelector('svg')).not.toBeNull();
      await price.click();
      expect(onValueChange.mock.lastCall?.[0]).toBe('price');
      await expect.element(price).toHaveAttribute('aria-checked', 'true');
      await expect.element(name).toHaveAttribute('aria-checked', 'false');
      await expect.element(screen.getByRole('group', { name: 'Sort by' })).toBeVisible();
    });
  });

  describe('ContextMenuSub()', () => {
    it('opens its submenu at the right of its trigger, its first item beside it, as wide as its items, the trigger on the accent background', async () => {
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent className='w-40'>
            <ContextMenuItem>Rename</ContextMenuItem>
            <ContextMenuSub>
              <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
              <ContextMenuSubContent data-testid='sub'>
                <ContextMenuItem>Watchlist</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const trigger = screen.getByRole('menuitem', { name: 'Move to' });
      await trigger.click();
      const sub = screen.getByTestId('sub');
      await expect.element(screen.getByRole('menuitem', { name: 'Watchlist' })).toBeVisible();
      await expect.element(trigger).toHaveAttribute('data-popup-open');
      await screen.getByRole('menuitem', { name: 'Watchlist' }).hover();
      await expect.element(trigger).toHaveStyle({ backgroundColor: themeColor('--accent') });
      await expect
        .poll(() => sub.element().getBoundingClientRect().left)
        .toBeGreaterThanOrEqual(trigger.element().getBoundingClientRect().right);
      // As wide as its items, at least 128 px, though its trigger is wider.
      await expect.poll(() => sub.element().getBoundingClientRect().width).toBe(128);
      const watchlist = screen.getByRole('menuitem', { name: 'Watchlist' }).element();
      await expect
        .poll(() =>
          Math.abs(
            watchlist.getBoundingClientRect().top - trigger.element().getBoundingClientRect().top,
          ),
        )
        .toBeLessThanOrEqual(1);
    });

    it('is dimmed and does not open while its trigger is disabled', async () => {
      const screen = await render(
        <ContextMenu defaultOpen>
          <ContextMenuTrigger>Chart</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuSub>
              <ContextMenuSubTrigger disabled>Move to</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem>Watchlist</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>,
      );
      const trigger = screen.getByRole('menuitem', { name: 'Move to' });
      // The menu fades in, so the item dims fully once the animation ends.
      await expect.poll(() => effectiveOpacity(trigger.element())).toBe(0.5);
      await trigger.click({ force: true });
      await expect
        .element(screen.getByRole('menuitem', { name: 'Watchlist' }))
        .not.toBeInTheDocument();
    });
  });
});
