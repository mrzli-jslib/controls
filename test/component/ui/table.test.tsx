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

function Amounts() {
  return (
    <Table>
      <TableCaption>The amounts</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Fruit</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Apple</TableCell>
          <TableCell>12</TableCell>
        </TableRow>
        <TableRow data-state='selected'>
          <TableCell>Cherry</TableCell>
          <TableCell>30</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>42</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe('table', () => {
  describe('Table()', () => {
    it('is a table named by its caption, with its heads and cells', async () => {
      const screen = await render(<Amounts />);
      await expect.element(screen.getByRole('table', { name: 'The amounts' })).toBeVisible();
      await expect.element(screen.getByRole('cell', { name: 'Fruit' })).toBeVisible();
      await expect.element(screen.getByRole('cell', { name: '30' })).toBeVisible();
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
      const screen = await render(<Amounts />);
      const head = screen.getByRole('rowgroup').first().element();
      expect(head.tagName).toBe('THEAD');
      expect(head.textContent).toBe('FruitAmount');
    });
  });

  describe('TableBody()', () => {
    it('holds the rows of the body, with no line under the last', async () => {
      const screen = await render(<Amounts />);
      const body = screen.getByRole('rowgroup').nth(1).element();
      expect(body.tagName).toBe('TBODY');
      const lastRow = screen.getByRole('row', { name: /Cherry/ }).element();
      expect(getComputedStyle(lastRow).borderBottomWidth).toBe('0px');
    });
  });

  describe('TableFooter()', () => {
    it('holds the rows of the foot, on a muted background', async () => {
      const screen = await render(<Amounts />);
      const foot = screen.getByRole('rowgroup').last().element();
      expect(foot.tagName).toBe('TFOOT');
      expect(getComputedStyle(foot).backgroundColor).not.toBe(TRANSPARENT);
    });
  });

  describe('TableRow()', () => {
    it('has a muted background while selected, and none otherwise', async () => {
      const screen = await render(<Amounts />);
      await expect
        .element(screen.getByRole('row', { name: /Apple/ }))
        .toHaveStyle({ backgroundColor: TRANSPARENT });
      await expect
        .element(screen.getByRole('row', { name: /Cherry/ }))
        .not.toHaveStyle({ backgroundColor: TRANSPARENT });
    });

    it('has a line under it in the border color', async () => {
      const screen = await render(<Amounts />);
      const row = screen.getByRole('row', { name: /Apple/ }).element();
      expect(getComputedStyle(row).borderBottomWidth).toBe('1px');
      expect(getComputedStyle(row).borderBottomColor).not.toBe(getComputedStyle(row).color);
    });
  });

  describe('TableHead()', () => {
    it('is a compact heading cell', async () => {
      const screen = await render(<Amounts />);
      const head = screen.getByRole('cell', { name: 'Fruit' });
      await expect.element(head).toHaveProperty('tagName', 'TH');
      await expect.element(head).toHaveStyle({ height: '28px' });
    });
  });

  describe('TableCell()', () => {
    it('is a compact cell', async () => {
      const screen = await render(<Amounts />);
      const cell = screen.getByRole('cell', { name: 'Apple' });
      await expect.element(cell).toHaveProperty('tagName', 'TD');
      await expect.element(cell).toHaveStyle({ height: '28px' });
    });
  });

  describe('TableCaption()', () => {
    it('shows under the table', async () => {
      const screen = await render(<Amounts />);
      const lastRow = screen.getByRole('row', { name: /Total/ }).element().getBoundingClientRect();
      const caption = screen.getByText('The amounts').element().getBoundingClientRect();
      expect(caption.top).toBeGreaterThanOrEqual(lastRow.bottom);
    });
  });
});
