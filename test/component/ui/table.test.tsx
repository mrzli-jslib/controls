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

// A sticky header of two rows over rows whose content is positioned, as a
// checkbox is, in a box that scrolls them.
function GroupedHeader() {
  return (
    <Table containerClassName='max-h-24' aria-label='Grouped'>
      <TableHeader sticky>
        <TableRow>
          <TableHead>Harvest</TableHead>
        </TableRow>
        <TableRow>
          <TableHead>Fruit</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 20 }, (_item, index) => (
          <TableRow key={index}>
            <TableCell>
              <span className='relative block'>Row {index}</span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function headerRows(header: Element): readonly [HTMLTableRowElement, HTMLTableRowElement] {
  const [first, second, ...rest] = header.querySelectorAll('tr');
  if (first === undefined || second === undefined || rest.length > 0) {
    throw new Error('the header has no two rows');
  }
  return [first, second];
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

    it('stays in place with its row borders as its lines unless it is sticky', async () => {
      const screen = await render(<Amounts />);
      const header = screen.getByRole('rowgroup').first().element();
      const row = screen.getByRole('row').first().element();
      expect(getComputedStyle(header).position).toBe('static');
      expect(getComputedStyle(header).boxShadow).toBe('none');
      expect(getComputedStyle(row).borderBottomWidth).toBe('1px');
    });

    it('when sticky, sticks at the top, muted, with inset shadows as its only lines', async () => {
      const screen = await render(<GroupedHeader />);
      const muted = await render(<span className='text-muted-foreground'>Muted</span>);
      const header = screen.getByRole('rowgroup').first().element();
      const [groupRow, nameRow] = headerRows(header);
      const style = getComputedStyle(header);
      expect(style.position).toBe('sticky');
      expect(style.top).toBe('0px');
      expect(style.backgroundColor).not.toBe(TRANSPARENT);
      expect(style.color).toBe(getComputedStyle(muted.getByText('Muted').element()).color);
      expect(style.boxShadow).toContain('inset');
      expect(getComputedStyle(groupRow).borderBottomWidth).toBe('0px');
      expect(getComputedStyle(nameRow).borderBottomWidth).toBe('0px');
      const groupHead = screen.getByRole('cell', { name: 'Harvest' }).element();
      const nameHead = screen.getByRole('cell', { name: 'Fruit' }).element();
      expect(getComputedStyle(groupHead).boxShadow).toContain('inset');
      expect(getComputedStyle(nameHead).boxShadow).toBe('none');
    });

    it('when sticky, keeps all its rows and its line at the top, over the rows, while they scroll', async () => {
      const screen = await render(<GroupedHeader />);
      const header = screen.getByRole('rowgroup').first().element();
      const box = screen.getByRole('table', { name: 'Grouped' }).element().parentElement;
      if (box === null) {
        throw new Error('no box around the table');
      }
      const rows = headerRows(header);
      const offsets = () =>
        rows.map((row) => row.getBoundingClientRect().top - box.getBoundingClientRect().top);
      const before = offsets();
      expect(before).toEqual([0, 28]);
      box.scrollTop = 100;
      expect(box.scrollTop).toBe(100);
      expect(offsets()).toEqual(before);
      expect(header.getBoundingClientRect().bottom).toBe(rows[1].getBoundingClientRect().bottom);
      expect(getComputedStyle(header).boxShadow).toContain('inset');
      const headerRect = header.getBoundingClientRect();
      const under = screen
        .getByText(/^Row /)
        .elements()
        .map((content) => content.getBoundingClientRect())
        .find((rect) => rect.top < headerRect.bottom && rect.bottom > headerRect.top + 1);
      if (under === undefined) {
        throw new Error('no row content under the header');
      }
      const covering = document.elementFromPoint(
        under.left + 4,
        Math.max(under.top, headerRect.top) + 1,
      );
      expect(header.contains(covering)).toBe(true);
    });

    it('when sticky, lets the classes of a head win', async () => {
      const screen = await render(
        <Table aria-label='Own'>
          <TableHeader sticky>
            <TableRow>
              <TableHead className='text-[rgb(255,0,0)] shadow-none'>Harvest</TableHead>
            </TableRow>
            <TableRow>
              <TableHead>Fruit</TableHead>
            </TableRow>
          </TableHeader>
        </Table>,
      );
      const head = screen.getByRole('cell', { name: 'Harvest' }).element();
      expect(getComputedStyle(head).color).toBe('rgb(255, 0, 0)');
      expect(getComputedStyle(head).boxShadow).not.toContain('inset');
    });

    it('keeps the classes of the caller', async () => {
      const screen = await render(
        <Table aria-label='Classes'>
          <TableHeader sticky className='uppercase'>
            <TableRow>
              <TableHead>Fruit</TableHead>
            </TableRow>
          </TableHeader>
        </Table>,
      );
      const head = screen.getByRole('rowgroup').element();
      expect(head.className).toContain('uppercase');
      expect(getComputedStyle(head).textTransform).toBe('uppercase');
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
