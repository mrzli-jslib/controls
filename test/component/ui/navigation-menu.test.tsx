import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '../../../src/ui/navigation-menu';
import { navigationMenuTriggerStyle } from '../../../src/ui/navigation-menu-trigger-style';
import { effectiveOpacity } from '../effective-opacity';

interface SiteProps {
  readonly value?: string | null;
  readonly onValueChange?: (value: string | null) => void;
  readonly toolsDisabled?: boolean;
}

// A site's navigation: two triggers with their content, and a link in the
// look of a trigger.
function Site({ value, onValueChange, toolsDisabled }: SiteProps) {
  return (
    <div className='p-20'>
      <NavigationMenu value={value} onValueChange={onValueChange} delay={0} closeDelay={0}>
        <NavigationMenuList>
          <NavigationMenuItem value='markets'>
            <NavigationMenuTrigger>Markets</NavigationMenuTrigger>
            <NavigationMenuContent data-testid='markets'>
              <ul className='w-48'>
                <li>
                  <NavigationMenuLink href='#stocks'>Stocks</NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href='#etfs' active>
                    ETFs
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value='tools'>
            <NavigationMenuTrigger disabled={toolsDisabled}>Tools</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href='#screener'>Screener</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href='#docs' className={navigationMenuTriggerStyle()}>
              Docs
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div data-testid='away' className='mt-40 h-10' />
    </div>
  );
}

// Renders the site with the pointer away from its triggers, where an earlier
// test may have left it, which would open a content while the pointer rests
// there.
async function renderSite(props: SiteProps) {
  const screen = await render(<Site {...props} />);
  await screen.getByTestId('away').hover();
  return screen;
}

describe('navigation-menu', () => {
  describe('NavigationMenu()', () => {
    it('is a navigation landmark with its triggers and links', async () => {
      const screen = await renderSite({});
      const navigation = screen.getByRole('navigation');
      await expect.element(navigation.getByRole('button', { name: 'Markets' })).toBeVisible();
      await expect.element(navigation.getByRole('link', { name: 'Docs' })).toBeVisible();
      await expect.element(screen.getByRole('link', { name: 'Stocks' })).not.toBeInTheDocument();
    });

    it('opens a content while the pointer rests on its trigger', async () => {
      const screen = await renderSite({});
      await screen.getByRole('button', { name: 'Markets' }).hover();
      await expect.element(screen.getByRole('link', { name: 'Stocks' })).toBeVisible();
    });

    it('keeps the content open as the pointer moves from the trigger to the popup', async () => {
      const screen = await renderSite({});
      await screen.getByRole('button', { name: 'Markets' }).hover();
      const stocks = screen.getByRole('link', { name: 'Stocks' });
      await expect.element(stocks).toBeVisible();
      await stocks.hover();
      await expect.element(stocks).toBeVisible();
    });

    it('opens the content of its value, and tells a click on another trigger', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await renderSite({ value: 'markets', onValueChange });
      await expect.element(screen.getByRole('link', { name: 'Stocks' })).toBeVisible();
      await screen.getByRole('button', { name: 'Tools' }).click();
      expect(onValueChange.mock.lastCall?.[0]).toBe('tools');
    });

    it('closes on Escape', async () => {
      const screen = await renderSite({});
      await screen.getByRole('button', { name: 'Markets' }).click();
      await expect.element(screen.getByRole('link', { name: 'Stocks' })).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('link', { name: 'Stocks' })).not.toBeInTheDocument();
    });
  });

  describe('NavigationMenuTrigger()', () => {
    it('is 28 px tall, and on the muted background with its chevron turned while open', async () => {
      const screen = await renderSite({});
      const trigger = screen.getByRole('button', { name: 'Markets' });
      expect(trigger.element().getBoundingClientRect().height).toBe(28);
      const chevron = trigger.element().querySelector('svg');
      expect(chevron).not.toBeNull();
      // The chevron turns back over 300 ms when an earlier test left a content
      // open.
      await expect.poll(() => getComputedStyle(chevron ?? trigger.element()).rotate).toBe('none');
      await trigger.click();
      await expect.element(trigger).toHaveAttribute('data-popup-open');
      await expect.poll(() => getComputedStyle(chevron ?? trigger.element()).rotate).toBe('180deg');
      await screen.getByRole('link', { name: 'Stocks' }).hover();
      await expect.element(trigger).not.toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
    });

    it('is dimmed and does not open while disabled', async () => {
      const screen = await renderSite({ toolsDisabled: true });
      const trigger = screen.getByRole('button', { name: 'Tools' });
      await expect.element(trigger).toHaveAttribute('data-disabled');
      expect(effectiveOpacity(trigger.element())).toBe(0.5);
      await trigger.click({ force: true });
      await expect.element(screen.getByRole('link', { name: 'Screener' })).not.toBeInTheDocument();
    });
  });

  describe('NavigationMenuContent()', () => {
    it('stands in a popup 8 px below its trigger, aligned with its start', async () => {
      const screen = await renderSite({});
      const trigger = screen.getByRole('button', { name: 'Markets' });
      await trigger.click();
      const content = screen.getByTestId('markets');
      await expect.element(content).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The popup grows and fades in, so its place settles when its
      // transition ends.
      await expect
        .poll(() =>
          Math.abs(content.element().getBoundingClientRect().top - (triggerBox.bottom + 8)),
        )
        .toBeLessThanOrEqual(0.5);
      await expect
        .poll(() => Math.abs(content.element().getBoundingClientRect().left - triggerBox.left))
        .toBeLessThanOrEqual(0.5);
    });

    it('has a strip across the 8 px gap between its trigger and the popup', async () => {
      const screen = await renderSite({});
      await screen.getByRole('button', { name: 'Markets' }).click();
      const content = screen.getByTestId('markets');
      await expect.element(content).toBeVisible();
      // The popup is a <nav>, in the positioner, which holds the strip.
      const positioner = content.element().closest('nav')?.parentElement;
      expect(positioner).toBeInstanceOf(HTMLElement);
      const strip = getComputedStyle(positioner ?? content.element(), '::before');
      expect(strip.position).toBe('absolute');
      expect(strip.height).toBe('8px');
      expect(strip.top).toBe('-8px');
    });
  });

  describe('NavigationMenuLink()', () => {
    it('is on a muted background while it is the current page', async () => {
      const screen = await renderSite({ value: 'markets' });
      const etfs = screen.getByRole('link', { name: 'ETFs' });
      await expect.element(etfs).toHaveAttribute('data-active');
      await expect.element(etfs).not.toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
      await expect
        .element(screen.getByRole('link', { name: 'Stocks' }))
        .toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
    });
  });
});
