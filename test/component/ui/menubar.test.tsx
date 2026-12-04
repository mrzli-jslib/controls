import { Grid3x3 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '../../../src/ui/menubar';
import { effectiveOpacity } from '../effective-opacity';
import { themeColor } from '../theme-color';

interface AppMenusProps {
  readonly onSave?: () => void;
  readonly onShowGridChange?: (checked: boolean) => void;
}

// An application's File and View menus.
function AppMenus({ onSave, onShowGridChange }: AppMenusProps) {
  return (
    <div className='p-20'>
      <Menubar data-testid='menubar'>
        <MenubarMenu>
          <MenubarTrigger className='w-40'>File</MenubarTrigger>
          <MenubarContent data-testid='file'>
            <MenubarGroup>
              <MenubarLabel>Document</MenubarLabel>
              <MenubarItem onClick={onSave}>
                Save
                <MenubarShortcut>⌘S</MenubarShortcut>
              </MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Export</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>CSV</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem onCheckedChange={onShowGridChange}>
              <Grid3x3 data-testid='grid-icon' />
              Show grid
            </MenubarCheckboxItem>
            <MenubarRadioGroup defaultValue='candles'>
              <MenubarRadioItem value='candles'>Candles</MenubarRadioItem>
              <MenubarRadioItem value='line'>Line</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger disabled>Help</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>About</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  );
}

describe('menubar', () => {
  describe('Menubar()', () => {
    it('is a menubar of its triggers, 30 px tall', async () => {
      const screen = await render(<AppMenus />);
      const menubar = screen.getByRole('menubar');
      await expect.element(menubar).toBeVisible();
      await expect.element(menubar.getByRole('menuitem', { name: 'File' })).toBeVisible();
      expect(menubar.element().getBoundingClientRect().height).toBe(30);
    });

    it('moves between its triggers with the arrow keys', async () => {
      const screen = await render(<AppMenus />);
      await userEvent.tab();
      await expect.element(screen.getByRole('menuitem', { name: 'File' })).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect.element(screen.getByRole('menuitem', { name: 'View' })).toHaveFocus();
    });
  });

  describe('MenubarTrigger()', () => {
    it('opens its menu, on the muted background while it is open', async () => {
      const screen = await render(<AppMenus />);
      const file = screen.getByRole('menuitem', { name: 'File' });
      expect(file.element().getBoundingClientRect().height).toBe(24);
      await file.click();
      await expect.element(screen.getByRole('menuitem', { name: /Save/ })).toBeVisible();
      await expect.element(file).toHaveAttribute('data-popup-open');
      await screen.getByRole('menuitem', { name: /Save/ }).hover();
      await expect.element(file).toHaveStyle({ backgroundColor: themeColor('--muted') });
    });

    it('is on the muted background while it has the keyboard focus', async () => {
      const screen = await render(<AppMenus />);
      await userEvent.tab();
      const file = screen.getByRole('menuitem', { name: 'File' });
      await expect.element(file).toHaveFocus();
      await expect.element(file).toHaveStyle({ backgroundColor: themeColor('--muted') });
    });

    it('is dimmed and does not open while disabled', async () => {
      const screen = await render(<AppMenus />);
      const help = screen.getByRole('menuitem', { name: 'Help' });
      await expect.element(help).toHaveAttribute('data-disabled');
      expect(effectiveOpacity(help.element())).toBe(0.5);
      await help.click({ force: true });
      await expect.element(screen.getByRole('menuitem', { name: 'About' })).not.toBeInTheDocument();
    });
  });

  describe('MenubarContent()', () => {
    it('stands 3 px below the menubar, as wide as its items, at least 128 px, though its trigger is wider', async () => {
      const screen = await render(<AppMenus />);
      await screen.getByRole('menuitem', { name: 'File' }).click();
      const content = screen.getByTestId('file');
      await expect.element(content).toBeVisible();
      const barBox = screen.getByTestId('menubar').element().getBoundingClientRect();
      // The popup slides in and zooms, so its place settles when the animation
      // ends, within the half pixel to which its positioner rounds it.
      await expect
        .poll(() => Math.abs(content.element().getBoundingClientRect().top - (barBox.bottom + 3)))
        .toBeLessThanOrEqual(0.5);
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(128);
    });
  });

  describe('MenubarItem()', () => {
    it('runs its onClick and closes the menu', async () => {
      const onSave = vi.fn<() => void>();
      const screen = await render(<AppMenus onSave={onSave} />);
      await screen.getByRole('menuitem', { name: 'File' }).click();
      await screen.getByRole('menuitem', { name: /Save/ }).click();
      expect(onSave).toHaveBeenCalledOnce();
      await expect.element(screen.getByTestId('file')).not.toBeInTheDocument();
    });
  });

  describe('MenubarLabel()', () => {
    it('names its group', async () => {
      const screen = await render(<AppMenus />);
      await screen.getByRole('menuitem', { name: 'File' }).click();
      await expect.element(screen.getByRole('group', { name: 'Document' })).toBeVisible();
    });
  });

  describe('MenubarCheckboxItem()', () => {
    it('is ticked by a click, with a 16 px check mark at its start, and 14 px icons', async () => {
      const onShowGridChange = vi.fn<(checked: boolean) => void>();
      const screen = await render(<AppMenus onShowGridChange={onShowGridChange} />);
      await screen.getByRole('menuitem', { name: 'View' }).click();
      const item = screen.getByRole('menuitemcheckbox', { name: 'Show grid' });
      await item.click();
      expect(onShowGridChange.mock.lastCall?.[0]).toBe(true);
      await expect.element(item).toHaveAttribute('aria-checked', 'true');
      // The check mark is in the indicator, the item's first <span>.
      await expect.poll(() => item.element().querySelector(':scope > span svg')).not.toBeNull();
      const check = item.element().querySelector(':scope > span svg');
      await expect
        .poll(
          () =>
            (check?.getBoundingClientRect().left ?? 0) -
            item.element().getBoundingClientRect().left,
        )
        .toBe(8);
      expect(check?.getBoundingClientRect().width).toBe(16);
      expect(screen.getByTestId('grid-icon').element().getBoundingClientRect().width).toBe(14);
      expect(getComputedStyle(item.element()).paddingLeft).toBe('30px');
    });
  });

  describe('MenubarRadioItem()', () => {
    it('picks its value on a click, with a check mark', async () => {
      const screen = await render(<AppMenus />);
      await screen.getByRole('menuitem', { name: 'View' }).click();
      const candles = screen.getByRole('menuitemradio', { name: 'Candles' });
      const line = screen.getByRole('menuitemradio', { name: 'Line' });
      await expect.element(candles).toHaveAttribute('aria-checked', 'true');
      await line.click();
      await expect.element(line).toHaveAttribute('aria-checked', 'true');
      await expect.element(candles).toHaveAttribute('aria-checked', 'false');
      // The check mark is in the indicator, the item's first <span>.
      await expect
        .poll(
          () => line.element().querySelector(':scope > span svg')?.getBoundingClientRect().width,
        )
        .toBe(16);
    });
  });

  describe('MenubarSub()', () => {
    it('opens its submenu from its trigger', async () => {
      const screen = await render(<AppMenus />);
      await screen.getByRole('menuitem', { name: 'File' }).click();
      await screen.getByRole('menuitem', { name: 'Export' }).click();
      await expect.element(screen.getByRole('menuitem', { name: 'CSV' })).toBeVisible();
    });
  });
});
