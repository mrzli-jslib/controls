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

  describe('TableHeader(), TableBody() and TableFooter()', () => {
    it('hold the rows of the head, the body and the foot', async () => {
      const screen = await render(<Closes />);
      const groups = screen.getByRole('rowgroup').elements();
      expect(groups.map((group) => group.tagName)).toEqual(['THEAD', 'TBODY', 'TFOOT']);
    });
  });

  describe('TableRow()', () => {
    it('has a muted background while selected, and none otherwise', async () => {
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

  describe('TableHead() and TableCell()', () => {
    it('are compact', async () => {
      const screen = await render(<Closes />);
      await expect
        .element(screen.getByRole('cell', { name: 'Symbol' }))
        .toHaveStyle({ height: '28px' });
      await expect
        .element(screen.getByRole('cell', { name: 'AAPL' }))
        .toHaveStyle({ height: '28px' });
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
