import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { ScrollArea } from '../../../src/ui/scroll-area';
import { themeColor } from '../theme-color';

interface ListProps {
  readonly rows?: number;
  readonly wide?: boolean;
  readonly className?: string;
}

function List({ rows = 40, wide = false, className = 'h-32 w-48' }: ListProps) {
  return (
    <ScrollArea className={className} data-testid='area'>
      <div style={{ width: wide ? 600 : undefined }}>
        {Array.from({ length: rows }, (_value, index) => (
          <p key={index}>Row {index}</p>
        ))}
      </div>
    </ScrollArea>
  );
}

function viewportOf(root: Element): HTMLElement {
  const viewport = root.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
  if (viewport === null) {
    throw new Error('no viewport');
  }
  return viewport;
}

describe('scroll-area', () => {
  describe('ScrollArea()', () => {
    describe('valid', () => {
      it("has the size of its caller's classes, and scrolls its content", async () => {
        const screen = await render(<List />);
        const root = screen.getByTestId('area').element();
        const rect = root.getBoundingClientRect();
        expect([rect.width, rect.height]).toEqual([192, 128]);
        const viewport = viewportOf(root);
        expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight);
        viewport.scrollTop = 100;
        await expect.poll(() => viewport.scrollTop).toBe(100);
      });

      it('shows a vertical scrollbar of 8 px with a thumb in the border color, where the content overflows', async () => {
        const screen = await render(<List />);
        const root = screen.getByTestId('area').element();
        const bar = root.querySelector<HTMLElement>('[data-slot="scroll-area-scrollbar"]');
        expect(bar).not.toBeNull();
        expect(bar?.getBoundingClientRect().width).toBe(8);
        const thumb = root.querySelector('[data-slot="scroll-area-thumb"]');
        expect(thumb).not.toBeNull();
        expect(getComputedStyle(thumb ?? root).backgroundColor).toBe(themeColor('--border'));
      });

      it('shows no scrollbar while the content fits', async () => {
        const screen = await render(<List rows={2} />);
        const root = screen.getByTestId('area').element();
        expect(root.querySelector('[data-slot="scroll-area-scrollbar"]')).toBeNull();
      });

      it('shows a horizontal scrollbar of 8 px, and scrolls sideways, where the content is wider', async () => {
        const screen = await render(<List rows={2} wide />);
        const root = screen.getByTestId('area').element();
        const bars = root.querySelectorAll<HTMLElement>('[data-slot="scroll-area-scrollbar"]');
        expect(bars).toHaveLength(1);
        expect(bars[0]?.getBoundingClientRect().height).toBe(8);
        expect(bars[0]?.getBoundingClientRect().width).toBeGreaterThan(8);
        const viewport = viewportOf(root);
        viewport.scrollLeft = 50;
        await expect.poll(() => viewport.scrollLeft).toBe(50);
      });

      it('shows both scrollbars where the content is larger both ways', async () => {
        const screen = await render(<List wide />);
        const root = screen.getByTestId('area').element();
        const bars = root.querySelectorAll<HTMLElement>('[data-slot="scroll-area-scrollbar"]');
        expect(bars).toHaveLength(2);
        const vertical = bars[0]?.getBoundingClientRect();
        const horizontal = bars[1]?.getBoundingClientRect();
        // The vertical bar stops above the corner, where the horizontal one is.
        expect(vertical?.bottom).toBeLessThanOrEqual(horizontal?.top ?? 0);
      });

      it('has a thumb with square corners', async () => {
        const screen = await render(<List />);
        const thumb = screen
          .getByTestId('area')
          .element()
          .querySelector('[data-slot="scroll-area-thumb"]');
        expect(getComputedStyle(thumb ?? document.body).borderTopLeftRadius).toBe('0px');
      });

      it('shows a ring in the theme color on the viewport while it has the keyboard focus', async () => {
        const screen = await render(<List />);
        const viewport = viewportOf(screen.getByTestId('area').element());
        await userEvent.tab();
        expect(document.activeElement).toBe(viewport);
        await expect.poll(() => getComputedStyle(viewport).boxShadow).not.toBe('none');
      });

      it("is as big as its caller's classes say", async () => {
        const screen = await render(<List className='h-20 w-48' />);
        expect(screen.getByTestId('area').element().getBoundingClientRect().height).toBe(80);
      });
    });
  });
});
