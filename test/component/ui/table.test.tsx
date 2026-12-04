import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../src/ui/table';
import { movePointerAway } from '../move-pointer-away';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

function Closes() {
  return (
    <Table>
      <TableCaption>The closes</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Symbol</TableHead>
          <TableHead>Close</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>AAPL</TableCell>
          <TableCell>189.84</TableCell>
        </TableRow>
        <TableRow data-state='selected'>
          <TableCell>MSFT</TableCell>
          <TableCell>411.22</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>601.06</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe('table', () => {
  describe('Table()', () => {
    it('is a table named by its caption, with its heads and cells', async () => {
      const screen = await render(<Closes />);
      await expect.element(screen.getByRole('table', { name: 'The closes' })).toBeVisible();
      await expect.element(screen.getByRole('cell', { name: 'Symbol' })).toBeVisible();
      await expect.element(screen.getByRole('cell', { name: '411.22' })).toBeVisible();
    });

    it('sits in a box that scrolls a wide table, which containerClassName styles', async () => {
      const screen = await render(
        <div className='w-40'>
          <Table containerClassName='max-h-10' aria-label='Wide'>
            <TableBody>
              <TableRow>
                <TableCell className='min-w-80'>Wide</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>,
      );
      const box = screen.getByRole('table', { name: 'Wide' }).element().parentElement;
      if (box === null) {
        throw new Error('no box around the table');
      }
      expect(getComputedStyle(box).overflowX).toBe('auto');
      expect(getComputedStyle(box).maxHeight).toBe('40px');
      expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
    });
  });

  describe('TableHeader()', () => {
    it('holds the rows of the head, first in the table', async () => {
      const screen = await render(<Closes />);
      const head = screen.getByRole('rowgroup').first().element();
      expect(head.tagName).toBe('THEAD');
      expect(head.textContent).toBe('SymbolClose');
    });
  });

  describe('TableBody()', () => {
    it('holds the rows of the body, with no line under the last', async () => {
      const screen = await render(<Closes />);
      const body = screen.getByRole('rowgroup').nth(1).element();
      expect(body.tagName).toBe('TBODY');
      const lastRow = screen.getByRole('row', { name: /MSFT/ }).element();
      expect(getComputedStyle(lastRow).borderBottomWidth).toBe('0px');
    });
  });

  describe('TableFooter()', () => {
    it('holds the rows of the foot, on a muted background', async () => {
      const screen = await render(<Closes />);
      const foot = screen.getByRole('rowgroup').last().element();
      expect(foot.tagName).toBe('TFOOT');
      expect(getComputedStyle(foot).backgroundColor).not.toBe(TRANSPARENT);
    });
  });

  describe('TableRow()', () => {
    it('has a muted background while selected, and none otherwise', async () => {
      await movePointerAway();
      const screen = await render(<Closes />);
      await expect
        .element(screen.getByRole('row', { name: /AAPL/ }))
        .toHaveStyle({ backgroundColor: TRANSPARENT });
      await expect
        .element(screen.getByRole('row', { name: /MSFT/ }))
        .not.toHaveStyle({ backgroundColor: TRANSPARENT });
    });

    it('has a line under it in the border color', async () => {
      const screen = await render(<Closes />);
      const row = screen.getByRole('row', { name: /AAPL/ }).element();
      expect(getComputedStyle(row).borderBottomWidth).toBe('1px');
      expect(getComputedStyle(row).borderBottomColor).not.toBe(getComputedStyle(row).color);
    });
  });

  describe('TableHead()', () => {
    it('is a compact heading cell', async () => {
      const screen = await render(<Closes />);
      const head = screen.getByRole('cell', { name: 'Symbol' });
      await expect.element(head).toHaveProperty('tagName', 'TH');
      await expect.element(head).toHaveStyle({ height: '28px' });
    });
  });

  describe('TableCell()', () => {
    it('is a compact cell', async () => {
      const screen = await render(<Closes />);
      const cell = screen.getByRole('cell', { name: 'AAPL' });
      await expect.element(cell).toHaveProperty('tagName', 'TD');
      await expect.element(cell).toHaveStyle({ height: '28px' });
    });
  });

  describe('TableCaption()', () => {
    it('shows under the table', async () => {
      const screen = await render(<Closes />);
      const lastRow = screen.getByRole('row', { name: /Total/ }).element().getBoundingClientRect();
      const caption = screen.getByText('The closes').element().getBoundingClientRect();
      expect(caption.top).toBeGreaterThanOrEqual(lastRow.bottom);
    });
  });
});
