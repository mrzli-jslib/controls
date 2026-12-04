import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../../src/ui/breadcrumb';
import { themeColor } from '../theme-color';

function Trail() {
  return (
    <Breadcrumb data-testid='nav'>
      <BreadcrumbList data-testid='list'>
        <BreadcrumbItem data-testid='item'>
          <BreadcrumbLink href='#home'>Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator data-testid='separator' />
        <BreadcrumbItem>
          <BreadcrumbEllipsis data-testid='ellipsis' />
        </BreadcrumbItem>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Orders</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

describe('breadcrumb', () => {
  describe('Breadcrumb()', () => {
    it('is a navigation named breadcrumb', async () => {
      const screen = await render(<Trail />);
      await expect.element(screen.getByRole('navigation', { name: 'breadcrumb' })).toBeVisible();
    });

    it('is named by a caller aria-label instead', async () => {
      const screen = await render(
        <Breadcrumb aria-label='Path'>
          <BreadcrumbList />
        </Breadcrumb>,
      );
      await expect.element(screen.getByRole('navigation', { name: 'Path' })).toBeInTheDocument();
    });
  });

  describe('BreadcrumbList()', () => {
    it('is a row of the steps with a gap of 4 px, in the muted color', async () => {
      const screen = await render(<Trail />);
      const style = getComputedStyle(screen.getByTestId('list').element());
      expect(style.display).toBe('flex');
      expect(style.columnGap).toBe('4px');
      expect(style.flexWrap).toBe('wrap');
      expect(style.color).toBe(themeColor('--muted-foreground'));
    });

    it("lets a caller's gap win over its own", async () => {
      const screen = await render(
        <Breadcrumb>
          <BreadcrumbList className='gap-4' data-testid='list' />
        </Breadcrumb>,
      );
      expect(getComputedStyle(screen.getByTestId('list').element()).columnGap).toBe('16px');
    });
  });

  describe('BreadcrumbItem()', () => {
    it('is an item of the list', async () => {
      const screen = await render(<Trail />);
      await expect.element(screen.getByRole('list')).toBeVisible();
      expect(screen.getByRole('listitem').elements().length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('BreadcrumbLink()', () => {
    it('is a link that takes the foreground color while the pointer is over it', async () => {
      const screen = await render(<Trail />);
      const link = screen.getByRole('link', { name: 'Home' });
      await expect.element(link).toHaveAttribute('href', '#home');
      expect(getComputedStyle(link.element()).color).toBe(themeColor('--muted-foreground'));
      await userEvent.hover(link);
      await expect
        .poll(() => getComputedStyle(link.element()).color)
        .toBe(themeColor('--foreground'));
    });

    it('renders as the element of render', async () => {
      const screen = await render(
        <BreadcrumbLink render={<button type='button' aria-label='Back' />}>Back</BreadcrumbLink>,
      );
      await expect.element(screen.getByRole('button', { name: 'Back' })).toBeVisible();
    });

    it("lets a caller's class win over its own", async () => {
      const screen = await render(
        <BreadcrumbLink className='transition-none'>Home</BreadcrumbLink>,
      );
      const link = screen.getByText('Home');
      expect(getComputedStyle(link.element()).transitionProperty).toBe('none');
      await expect
        .element(screen.getByText('Home'))
        .toHaveAttribute('data-slot', 'breadcrumb-link');
    });
  });

  describe('BreadcrumbPage()', () => {
    it('is the current page, a disabled link in the foreground color', async () => {
      const screen = await render(<Trail />);
      const page = screen.getByRole('link', { name: 'Orders' });
      await expect.element(page).toHaveAttribute('aria-current', 'page');
      await expect.element(page).toHaveAttribute('aria-disabled', 'true');
      expect(getComputedStyle(page.element()).color).toBe(themeColor('--foreground'));
    });
  });

  describe('BreadcrumbSeparator()', () => {
    it('shows a chevron of 14 px that assistive technology skips', async () => {
      const screen = await render(<Trail />);
      const separator = screen.getByTestId('separator');
      await expect.element(separator).toHaveAttribute('aria-hidden', 'true');
      await expect.element(separator).toHaveAttribute('role', 'presentation');
      const icon = separator.element().querySelector('svg');
      expect(icon?.classList.contains('lucide-chevron-right')).toBe(true);
      expect(icon?.getBoundingClientRect().width).toBe(14);
    });

    it('shows its children instead of the chevron', async () => {
      const screen = await render(<Trail />);
      await expect.element(screen.getByText('/')).toBeInTheDocument();
    });
  });

  describe('BreadcrumbEllipsis()', () => {
    it('shows three dots in a box of 16 px, with the text More, hidden from assistive technology', async () => {
      const screen = await render(<Trail />);
      const ellipsis = screen.getByTestId('ellipsis');
      const element = ellipsis.element();
      expect(element.getBoundingClientRect().width).toBe(16);
      expect(element.querySelector('svg')?.classList.contains('lucide-ellipsis')).toBe(true);
      await expect.element(ellipsis).toHaveAttribute('aria-hidden', 'true');
      expect(element.textContent).toBe('More');
    });
  });
});
