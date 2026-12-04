import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../../../src/ui/dropdown-menu';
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
      <DropdownMenu>
        <DropdownMenuTrigger className='w-40'>Actions</DropdownMenuTrigger>
        <DropdownMenuContent className={contentClassName} data-testid='content'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>List</DropdownMenuLabel>
            <DropdownMenuItem onClick={onRename}>
              Rename
              <DropdownMenuShortcut data-testid='shortcut'>F2</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator data-testid='separator' />
          <DropdownMenuItem variant='destructive'>Delete</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

describe('dropdown-menu', () => {
  describe('DropdownMenu()', () => {
    it('opens on a click on its trigger', async () => {
      const screen = await render(<Actions />);
      await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
      await screen.getByRole('button', { name: 'Actions' }).click();
      await expect.element(screen.getByRole('menuitem', { name: /Rename/ })).toBeVisible();
    });

    it('runs a clicked item and closes', async () => {
      const onRename = vi.fn<() => void>();
      const screen = await render(<Actions onRename={onRename} />);
      await screen.getByRole('button', { name: 'Actions' }).click();
      await screen.getByRole('menuitem', { name: /Rename/ }).click();
      expect(onRename).toHaveBeenCalledOnce();
      await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
    });

    it('closes on Escape', async () => {
      const screen = await render(<Actions />);
      await screen.getByRole('button', { name: 'Actions' }).click();
      await expect.element(screen.getByRole('menu')).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
    });
  });

  describe('DropdownMenuContent()', () => {
    it('stands below its trigger, aligned with its start, 4 px away, as wide as it', async () => {
      const screen = await render(<Actions />);
      const trigger = screen.getByRole('button', { name: 'Actions' });
      await trigger.click();
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The popup slides in and zooms, so its place settles when the animation
      // ends, within the half pixel to which its positioner rounds it.
      await expect
        .poll(() =>
          Math.abs(content.element().getBoundingClientRect().top - (triggerBox.bottom + 4)),
        )
        .toBeLessThanOrEqual(0.5);
      await expect
        .poll(() => Math.abs(content.element().getBoundingClientRect().left - triggerBox.left))
        .toBeLessThanOrEqual(0.5);
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(160);
    });

    it('takes a width of its caller', async () => {
      const screen = await render(<Actions contentClassName='w-56' />);
      await screen.getByRole('button', { name: 'Actions' }).click();
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(224);
    });
  });

  describe('DropdownMenuItem()', () => {
    it('is highlighted with the arrow keys, on the accent background', async () => {
      const screen = await render(<Actions />);
      await screen.getByRole('button', { name: 'Actions' }).click();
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
      await screen.getByRole('button', { name: 'Actions' }).click();
      await expect
        .element(screen.getByRole('menuitem', { name: 'Delete' }))
        .toHaveStyle({ color: themeColor('--destructive') });
    });

    it('takes a color of its caller over that of its look', async () => {
      const screen = await render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem variant='destructive' className='text-primary'>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      await expect
        .element(screen.getByRole('menuitem', { name: 'Delete' }))
        .toHaveStyle({ color: themeColor('--primary') });
    });

    it('lines its text up with an icon with inset, and not without it', async () => {
      const screen = await render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem inset>Inset</DropdownMenuItem>
            <DropdownMenuItem inset={false}>Plain</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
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
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem disabled onClick={onClick}>
              Export
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      const item = screen.getByRole('menuitem', { name: 'Export' });
      await expect.element(item).toHaveAttribute('data-disabled');
      // The menu fades in, so the item dims fully once the animation ends.
      await expect.poll(() => effectiveOpacity(item.element())).toBe(0.5);
      await item.click({ force: true });
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('DropdownMenuShortcut()', () => {
    it('is muted, and in the accent color while its item is highlighted', async () => {
      const screen = await render(<Actions />);
      await screen.getByRole('button', { name: 'Actions' }).click();
      const shortcut = screen.getByTestId('shortcut');
      await expect.element(shortcut).toHaveStyle({ color: themeColor('--muted-foreground') });
      await screen.getByRole('menuitem', { name: /Rename/ }).hover();
      await expect.element(shortcut).toHaveStyle({ color: themeColor('--accent-foreground') });
    });
  });

  describe('DropdownMenuLabel()', () => {
    it('names its group', async () => {
      const screen = await render(<Actions />);
      await screen.getByRole('button', { name: 'Actions' }).click();
      await expect.element(screen.getByRole('group', { name: 'List' })).toBeVisible();
    });
  });

  describe('DropdownMenuSeparator()', () => {
    it('is a line between items', async () => {
      const screen = await render(<Actions />);
      await screen.getByRole('button', { name: 'Actions' }).click();
      const separator = screen.getByTestId('separator');
      await expect.element(separator).toHaveAttribute('role', 'separator');
      // The menu zooms in, so the line is 1 px tall once the animation ends.
      await expect.poll(() => separator.element().getBoundingClientRect().height).toBe(1);
    });
  });

  describe('DropdownMenuCheckboxItem()', () => {
    it('is ticked by a click, with a check mark, and leaves the menu open', async () => {
      const onCheckedChange = vi.fn<(checked: boolean) => void>();
      const screen = await render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>View</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuCheckboxItem onCheckedChange={onCheckedChange}>
              Volume
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>,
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

  describe('DropdownMenuRadioItem()', () => {
    it('picks its value on a click, with a check mark', async () => {
      const onValueChange = vi.fn<(value: string) => void>();
      const screen = await render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Sort</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup defaultValue='name' onValueChange={onValueChange}>
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuRadioItem value='name'>Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value='price'>Price</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>,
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

  describe('DropdownMenuSub()', () => {
    it('opens its submenu at the right of its trigger, as wide as its items, the trigger on the accent background', async () => {
      const screen = await render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent className='w-40'>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
              <DropdownMenuSubContent data-testid='sub'>
                <DropdownMenuItem>Watchlist</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>,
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
    });

    it('is dimmed and does not open while its trigger is disabled', async () => {
      const screen = await render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger disabled>Move to</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Watchlist</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>,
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
