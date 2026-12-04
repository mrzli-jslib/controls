import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../../src/ui/pagination';
import { themeColor } from '../theme-color';

// A button for a link's render prop, which gets its label from the link's
// children or aria-label.
function PageButton(props: ComponentProps<'button'>) {
  return <button type='button' {...props} />;
}

function Pages() {
  return (
    <Pagination data-testid='nav'>
      <PaginationContent data-testid='content'>
        <PaginationItem>
          <PaginationPrevious href='?page=1' />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='?page=1'>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='?page=2' isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis data-testid='ellipsis' />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href='?page=3' />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

describe('pagination', () => {
  describe('Pagination()', () => {
    it('is a navigation named pagination, centered in its box', async () => {
      const screen = await render(<Pages />);
      const nav = screen.getByRole('navigation', { name: 'pagination' });
      await expect.element(nav).toBeVisible();
      expect(getComputedStyle(nav.element()).justifyContent).toBe('center');
    });

    it('is named by a caller aria-label instead', async () => {
      const screen = await render(<Pagination aria-label='Orders pages' />);
      await expect
        .element(screen.getByRole('navigation', { name: 'Orders pages' }))
        .toBeInTheDocument();
    });
  });

  describe('PaginationContent()', () => {
    it('is a row of the items with a gap of 2 px', async () => {
      const screen = await render(<Pages />);
      const style = getComputedStyle(screen.getByTestId('content').element());
      expect(style.display).toBe('flex');
      expect(style.columnGap).toBe('2px');
    });
  });

  describe('PaginationLink()', () => {
    describe('valid', () => {
      it('is a link that is a 28 px square, plain until the pointer is over it', async () => {
        const screen = await render(<Pages />);
        const link = screen.getByRole('link', { name: '1' });
        await expect.element(link).toHaveAttribute('href', '?page=1');
        const rect = link.element().getBoundingClientRect();
        expect([rect.width, rect.height]).toEqual([28, 28]);
        expect(getComputedStyle(link.element()).backgroundColor).toBe('rgba(0, 0, 0, 0)');
        await userEvent.hover(link);
        await expect
          .poll(() => getComputedStyle(link.element()).backgroundColor)
          .toBe(themeColor('--muted'));
      });

      it('is outlined and the current page while it is active', async () => {
        const screen = await render(<Pages />);
        const active = screen.getByRole('link', { name: '2' });
        await expect.element(active).toHaveAttribute('aria-current', 'page');
        await expect.element(active).toHaveAttribute('data-active');
        expect(getComputedStyle(active.element()).borderTopColor).toBe(themeColor('--border'));
        const other = screen.getByRole('link', { name: '1' });
        await expect.element(other).not.toHaveAttribute('aria-current');
        await expect.element(other).not.toHaveAttribute('data-active');
      });

      it('has the size that size says', async () => {
        const screen = await render(
          <PaginationLink href='?page=1' size='lg'>
            Page
          </PaginationLink>,
        );
        const link = screen.getByRole('link', { name: 'Page' });
        expect(link.element().getBoundingClientRect().height).toBe(32);
      });

      it("lets a caller's class win over its own", async () => {
        const screen = await render(
          <PaginationLink href='?page=1' className='h-10'>
            1
          </PaginationLink>,
        );
        const link = screen.getByRole('link', { name: '1' });
        expect(link.element().getBoundingClientRect().height).toBe(40);
      });

      it('renders as the element of render, which keeps its classes and state', async () => {
        const screen = await render(
          <PaginationLink render={<PageButton />} isActive>
            2
          </PaginationLink>,
        );
        const page = screen.getByRole('button', { name: '2' });
        await expect.element(page).toHaveAttribute('aria-current', 'page');
        await expect.element(page).toHaveAttribute('data-slot', 'pagination-link');
        await expect.element(page).toHaveAttribute('data-active');
        const rect = page.element().getBoundingClientRect();
        expect([rect.width, rect.height]).toEqual([28, 28]);
        expect(getComputedStyle(page.element()).borderTopColor).toBe(themeColor('--border'));
      });

      it('is reached by the keyboard and pressed with Enter as a button without an href', async () => {
        const onClick = vi.fn<() => void>();
        const screen = await render(
          <PaginationLink render={<PageButton />} onClick={onClick}>
            3
          </PaginationLink>,
        );
        await userEvent.tab();
        const page = screen.getByRole('button', { name: '3' });
        await expect.element(page).toHaveFocus();
        await userEvent.keyboard('{Enter}');
        expect(onClick).toHaveBeenCalledTimes(1);
      });
    });

    describe('throws', () => {
      it('for a size that is not one of the sizes', async () => {
        const call = async () => {
          // The size is none of the list, to check the link's guard.
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          await render(<PaginationLink size={'huge' as 'icon'}>1</PaginationLink>);
        };
        await expect(call()).rejects.toThrow(
          new Error(
            `'options.size' must be one of default, xs, sm, lg, icon, icon-xs, icon-sm, icon-lg, got "huge"`,
          ),
        );
      });
    });
  });

  describe('PaginationPrevious()', () => {
    it('is named for assistive technology, and shows its text on a wide screen', async () => {
      const screen = await render(<Pages />);
      const previous = screen.getByRole('link', { name: 'Go to previous page' });
      await expect.element(previous).toHaveAttribute('href', '?page=1');
      // The page is wider than 640 px in the test browser.
      await expect.element(previous).toHaveTextContent('Previous');
      expect(previous.element().querySelector('.lucide-chevron-left')).not.toBeNull();
    });

    it('renders as the element of render, with its name and its arrow', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(<PaginationPrevious render={<PageButton />} onClick={onClick} />);
      const previous = screen.getByRole('button', { name: 'Go to previous page' });
      expect(previous.element().querySelector('.lucide-chevron-left')).not.toBeNull();
      await userEvent.click(previous);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('has the text that text says, and a padding of 6 px beside its arrow', async () => {
      const screen = await render(<PaginationPrevious href='?page=1' text='Back' />);
      const previous = screen.getByRole('link', { name: 'Go to previous page' });
      await expect.element(previous).toHaveTextContent('Back');
      expect(getComputedStyle(previous.element()).paddingLeft).toBe('6px');
      expect(getComputedStyle(previous.element()).paddingRight).toBe('8px');
    });
  });

  describe('PaginationNext()', () => {
    it('is named for assistive technology, with its text before its arrow', async () => {
      const screen = await render(<Pages />);
      const next = screen.getByRole('link', { name: 'Go to next page' });
      await expect.element(next).toHaveAttribute('href', '?page=3');
      await expect.element(next).toHaveTextContent('Next');
      expect(next.element().querySelector('.lucide-chevron-right')).not.toBeNull();
      expect(getComputedStyle(next.element()).paddingRight).toBe('6px');
    });

    it('renders as the element of render', async () => {
      const screen = await render(<PaginationNext render={<PageButton />} />);
      const next = screen.getByRole('button', { name: 'Go to next page' });
      expect(next.element().querySelector('.lucide-chevron-right')).not.toBeNull();
    });
  });

  describe('PaginationEllipsis()', () => {
    it('is a 28 px square with three dots, hidden from assistive technology', async () => {
      const screen = await render(<Pages />);
      const ellipsis = screen.getByTestId('ellipsis');
      const rect = ellipsis.element().getBoundingClientRect();
      expect([rect.width, rect.height]).toEqual([28, 28]);
      await expect.element(ellipsis).toHaveAttribute('aria-hidden', 'true');
      expect(ellipsis.element().querySelector('.lucide-ellipsis')).not.toBeNull();
    });
  });
});
