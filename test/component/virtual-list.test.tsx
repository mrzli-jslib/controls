import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { VirtualList } from '../../src/virtual-list';

const ROW_HEIGHT = 20;
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

interface ListProps {
  readonly count: number;
  readonly selected: number | undefined;
  readonly rowClassName?: string;
  readonly header?: ReactNode;
  readonly className?: string;
  readonly contentClassName?: string;
}

// A box 100 px tall.
function List({
  count,
  selected,
  rowClassName,
  header,
  className = 'h-[100px]',
  contentClassName,
}: ListProps): ReactNode {
  return (
    <VirtualList
      className={className}
      contentClassName={contentClassName}
      header={header}
      count={count}
      rowHeight={ROW_HEIGHT}
      selected={selected}
      rowClassName={rowClassName}
      renderRow={(index) => <span data-row={index}>{`Row ${index}`}</span>}
    />
  );
}

function boxOf(container: HTMLElement): HTMLElement {
  const box = container.firstElementChild;
  if (!(box instanceof HTMLElement)) {
    throw new Error('no list box rendered');
  }
  return box;
}

// The header of the tests: 30 px tall, with its own background.
const HEADER_HEIGHT = 30;
const HEADER = (
  <div data-header className='h-[30px] bg-background'>
    Header
  </div>
);

function slotOf(container: HTMLElement): HTMLElement {
  const box = container.querySelector<HTMLElement>('[data-slot="virtual-list"]');
  if (box === null) {
    throw new Error('no list box with the slot rendered');
  }
  return box;
}

function elementOf(container: HTMLElement, selector: string): HTMLElement {
  const element = container.querySelector<HTMLElement>(selector);
  if (element === null) {
    throw new Error(`no element for ${selector} rendered`);
  }
  return element;
}

function rowsOf(container: HTMLElement): readonly number[] {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-row]'), (row) =>
    Number(row.dataset['row']),
  );
}

function selectedRowOf(container: HTMLElement): HTMLElement {
  const row = container.querySelector<HTMLElement>('[data-state="selected"]');
  if (row === null) {
    throw new Error('no selected row rendered');
  }
  return row;
}

describe('virtual-list', () => {
  describe('VirtualList()', () => {
    it('draws only a window of rows of a huge list, and another after a scroll', async () => {
      const screen = await render(<List count={200_000} selected={undefined} />);
      const box = boxOf(screen.container);
      await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
      expect(rowsOf(screen.container).length).toBeLessThan(30);
      expect(rowsOf(screen.container)[0]).toBe(0);
      box.scrollTop = 20_000 * ROW_HEIGHT;
      await expect.poll(() => rowsOf(screen.container)[0]).toBeGreaterThan(19_000);
      expect(rowsOf(screen.container).length).toBeLessThan(30);
    });

    it('scrolls a selected row that is off screen into view, and keeps one already in view where it is', async () => {
      const screen = await render(<List count={100_000} selected={2} />);
      const box = boxOf(screen.container);
      await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
      expect(box.scrollTop).toBe(0);
      await screen.rerender(<List count={100_000} selected={50_000} />);
      // The row's bottom edge at the box's bottom.
      await expect.poll(() => box.scrollTop).toBe(50_001 * ROW_HEIGHT - 100);
      await expect.poll(() => rowsOf(screen.container)).toContain(50_000);
    });

    it('marks the selected row, on the muted background', async () => {
      const screen = await render(<List count={50} selected={3} />);
      await expect
        .poll(() => screen.container.querySelectorAll('[data-state="selected"]').length)
        .toBe(1);
      const selected = selectedRowOf(screen.container);
      expect(selected.textContent).toBe('Row 3');
      expect(getComputedStyle(selected).backgroundColor).not.toBe(TRANSPARENT);
    });

    it('gives its rows the classes of rowClassName, which win over its own', async () => {
      const screen = await render(
        <List count={50} selected={3} rowClassName='px-1 data-[state=selected]:bg-transparent' />,
      );
      await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
      const selected = selectedRowOf(screen.container);
      expect(getComputedStyle(selected).backgroundColor).toBe(TRANSPARENT);
      expect(getComputedStyle(selected).paddingLeft).toBe('4px');
    });

    it('draws nothing for an empty list', async () => {
      const screen = await render(<List count={0} selected={undefined} />);
      await expect.poll(() => boxOf(screen.container).clientHeight).toBe(100);
      expect(rowsOf(screen.container)).toEqual([]);
    });

    it('draws the rows that arrive, and scrolls to a selection kept from before', async () => {
      const screen = await render(<List count={0} selected={50} />);
      const box = boxOf(screen.container);
      await expect.poll(() => box.clientHeight).toBe(100);
      expect(rowsOf(screen.container)).toEqual([]);
      await screen.rerender(<List count={1000} selected={50} />);
      await expect.poll(() => box.scrollTop).toBe(51 * ROW_HEIGHT - 100);
      await expect.poll(() => rowsOf(screen.container)).toContain(50);
      expect(selectedRowOf(screen.container).textContent).toBe('Row 50');
    });

    it('draws no row past the end of a list that shrinks', async () => {
      const drawn: number[] = [];
      function Shrinking({ count }: { readonly count: number }): ReactNode {
        return (
          <VirtualList
            className='h-[100px]'
            count={count}
            rowHeight={ROW_HEIGHT}
            selected={undefined}
            renderRow={(index) => {
              drawn.push(index);
              return <span data-row={index}>{`Row ${index}`}</span>;
            }}
          />
        );
      }
      const screen = await render(<Shrinking count={50} />);
      await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
      drawn.length = 0;
      await screen.rerender(<Shrinking count={2} />);
      await expect.poll(() => rowsOf(screen.container)).toEqual([0, 1]);
      expect(drawn.every((index) => index < 2)).toBe(true);
    });

    describe('without a header', () => {
      it('has the slot on the box, which is the whole content, and draws the rows of its height', async () => {
        const screen = await render(<List count={1000} selected={undefined} />);
        const box = boxOf(screen.container);
        await expect.poll(() => rowsOf(screen.container).length).toBe(10);
        expect(slotOf(screen.container)).toBe(box);
        expect(box.scrollHeight).toBe(1000 * ROW_HEIGHT);
        expect(box.scrollWidth).toBe(box.clientWidth);
        expect(box.querySelector('[data-header]')).toBeNull();
      });
    });

    describe('with a header', () => {
      it('keeps the header at the top of the box while the rows scroll', async () => {
        const screen = await render(<List count={1000} selected={undefined} header={HEADER} />);
        const box = slotOf(screen.container);
        const header = elementOf(screen.container, '[data-header]');
        await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
        expect(header.getBoundingClientRect().top).toBe(box.getBoundingClientRect().top);
        box.scrollTop = 300;
        await expect.poll(() => rowsOf(screen.container)[0]).toBeGreaterThan(0);
        expect(header.getBoundingClientRect().top).toBe(box.getBoundingClientRect().top);
        const row = elementOf(screen.container, '[data-row="15"]').parentElement;
        if (row === null) {
          throw new Error('row has no box');
        }
        // Row 15 starts 300 px into the rows, which start below the header.
        expect(row.getBoundingClientRect().top).toBe(
          box.getBoundingClientRect().top + HEADER_HEIGHT,
        );
      });

      it('scrolls the header and the rows sideways together, within the content width', async () => {
        const screen = await render(
          <List
            count={1000}
            selected={undefined}
            header={HEADER}
            className='h-[100px] w-[100px]'
            contentClassName='w-[300px]'
          />,
        );
        const box = slotOf(screen.container);
        const header = elementOf(screen.container, '[data-header]');
        await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
        const row = elementOf(screen.container, '[data-row="0"]').parentElement;
        if (row === null) {
          throw new Error('row has no box');
        }
        expect(box.scrollWidth).toBe(300);
        expect(header.getBoundingClientRect().width).toBe(300);
        expect(row.getBoundingClientRect().width).toBe(300);
        const headerLeft = header.getBoundingClientRect().left;
        const rowLeft = row.getBoundingClientRect().left;
        box.scrollLeft = 80;
        await expect.poll(() => header.getBoundingClientRect().left).toBe(headerLeft - 80);
        expect(row.getBoundingClientRect().left).toBe(rowLeft - 80);
      });

      it('reveals a selected row below the header, from below and from above', async () => {
        const screen = await render(<List count={1000} selected={undefined} header={HEADER} />);
        const box = slotOf(screen.container);
        await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
        await screen.rerender(<List count={1000} selected={50} header={HEADER} />);
        // The row's bottom edge at the box's bottom: 70 px of rows are in view.
        await expect.poll(() => box.scrollTop).toBe(51 * ROW_HEIGHT - (100 - HEADER_HEIGHT));
        await expect.poll(() => rowsOf(screen.container)).toContain(50);
        expect(selectedRowOf(screen.container).getBoundingClientRect().bottom).toBe(
          box.getBoundingClientRect().bottom,
        );
        await screen.rerender(<List count={1000} selected={40} header={HEADER} />);
        // The row's top edge just below the header, not under it.
        await expect.poll(() => box.scrollTop).toBe(40 * ROW_HEIGHT);
        await expect.poll(() => rowsOf(screen.container)).toContain(40);
        expect(selectedRowOf(screen.container).getBoundingClientRect().top).toBe(
          box.getBoundingClientRect().top + HEADER_HEIGHT,
        );
      });

      it('reveals the last row in full below the header and above a horizontal scrollbar', async () => {
        const screen = await render(
          <List
            count={1000}
            selected={undefined}
            header={HEADER}
            className='h-[100px] w-[100px] overflow-x-scroll'
            contentClassName='w-[300px]'
          />,
        );
        const box = slotOf(screen.container);
        await expect.poll(() => rowsOf(screen.container).length).toBeGreaterThan(5);
        await screen.rerender(
          <List
            count={1000}
            selected={999}
            header={HEADER}
            className='h-[100px] w-[100px] overflow-x-scroll'
            contentClassName='w-[300px]'
          />,
        );
        await expect
          .poll(() => box.scrollTop)
          .toBe(1000 * ROW_HEIGHT + HEADER_HEIGHT - box.clientHeight);
        await expect.poll(() => rowsOf(screen.container)).toContain(999);
        const clientBottom = box.getBoundingClientRect().top + box.clientHeight;
        expect(selectedRowOf(screen.container).getBoundingClientRect().bottom).toBe(clientBottom);
        expect(selectedRowOf(screen.container).getBoundingClientRect().top).toBeGreaterThanOrEqual(
          box.getBoundingClientRect().top + HEADER_HEIGHT,
        );
      });

      it('reveals the last row in full below the header', async () => {
        const screen = await render(<List count={1000} selected={999} header={HEADER} />);
        const box = slotOf(screen.container);
        await expect.poll(() => rowsOf(screen.container)).toContain(999);
        await expect
          .poll(() => box.scrollTop)
          .toBe(1000 * ROW_HEIGHT + HEADER_HEIGHT - box.clientHeight);
        const row = selectedRowOf(screen.container).getBoundingClientRect();
        expect(row.bottom).toBe(box.getBoundingClientRect().bottom);
        expect(row.top).toBeGreaterThanOrEqual(box.getBoundingClientRect().top + HEADER_HEIGHT);
      });

      it('draws the rows of the height that the header leaves', async () => {
        const screen = await render(<List count={1000} selected={undefined} header={HEADER} />);
        // 70 px of rows are 4 rows in part, and 5 more beyond them.
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
      });

      it('follows a header that changes its height', async () => {
        function Changing({ tall }: { readonly tall: boolean }): ReactNode {
          return (
            <List
              count={1000}
              selected={undefined}
              header={<div className={tall ? 'h-[60px]' : 'h-[30px]'}>Header</div>}
            />
          );
        }
        const screen = await render(<Changing tall={false} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
        await screen.rerender(<Changing tall={true} />);
        // 40 px of rows are 2 rows, and 5 more beyond them.
        await expect.poll(() => rowsOf(screen.container).length).toBe(7);
      });

      it('follows a header that changes its height in content of a fixed height', async () => {
        function Changing({ tall }: { readonly tall: boolean }): ReactNode {
          return (
            <List
              count={1000}
              selected={undefined}
              contentClassName='h-[3000px]'
              header={<div className={tall ? 'h-[60px]' : 'h-[30px]'}>Header</div>}
            />
          );
        }
        const screen = await render(<Changing tall={false} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
        await screen.rerender(<Changing tall={true} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(7);
        await screen.rerender(<Changing tall={false} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
      });

      it('follows a header that comes and goes', async () => {
        const screen = await render(<List count={1000} selected={undefined} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(10);
        await screen.rerender(<List count={1000} selected={undefined} header={HEADER} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
        await screen.rerender(<List count={1000} selected={undefined} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(10);
      });

      it('reveals a row selected from the start below the header', async () => {
        const screen = await render(<List count={1000} selected={50} header={HEADER} />);
        const box = slotOf(screen.container);
        await expect.poll(() => box.scrollTop).toBe(51 * ROW_HEIGHT - (100 - HEADER_HEIGHT));
        await expect.poll(() => rowsOf(screen.container)).toContain(50);
      });

      it('leaves the view where the user scrolled it when a header is added', async () => {
        const screen = await render(<List count={1000} selected={50} />);
        const box = slotOf(screen.container);
        await expect.poll(() => rowsOf(screen.container)).toContain(50);
        box.scrollTop = 0;
        await expect.poll(() => rowsOf(screen.container)[0]).toBe(0);
        await screen.rerender(<List count={1000} selected={50} header={HEADER} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
        expect(box.scrollTop).toBe(0);
      });

      it('leaves the view where the user scrolled it when the header changes its height', async () => {
        function Changing({ tall }: { readonly tall: boolean }): ReactNode {
          return (
            <List
              count={1000}
              selected={50}
              header={<div className={tall ? 'h-[60px]' : 'h-[30px]'}>Header</div>}
            />
          );
        }
        const screen = await render(<Changing tall={false} />);
        const box = slotOf(screen.container);
        await expect.poll(() => rowsOf(screen.container)).toContain(50);
        box.scrollTop = 0;
        await expect.poll(() => rowsOf(screen.container)[0]).toBe(0);
        await screen.rerender(<Changing tall={true} />);
        await expect.poll(() => rowsOf(screen.container).length).toBe(7);
        expect(box.scrollTop).toBe(0);
      });

      it('renders the rows once for each scroll that changes the drawn rows', async () => {
        const drawn: number[] = [];
        const screen = await render(
          <VirtualList
            className='h-[100px]'
            header={HEADER}
            count={1000}
            rowHeight={ROW_HEIGHT}
            selected={undefined}
            renderRow={(index) => {
              drawn.push(index);
              return <span data-row={index}>{`Row ${index}`}</span>;
            }}
          />,
        );
        const box = slotOf(screen.container);
        await expect.poll(() => rowsOf(screen.container).length).toBe(9);
        for (const scrollTop of [400, 800, 1200]) {
          drawn.length = 0;
          box.scrollTop = scrollTop;
          await expect.poll(() => rowsOf(screen.container)[0]).toBe(scrollTop / ROW_HEIGHT - 5);
          expect(drawn).toEqual(rowsOf(screen.container));
        }
      });
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly count: number;
        readonly rowHeight: number;
        readonly selected: number | undefined;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'a negative count',
          count: -1,
          rowHeight: 20,
          selected: undefined,
          message: `'count' must be a non-negative integer, got -1`,
        },
        {
          description: 'a count that is not an integer',
          count: 1.5,
          rowHeight: 20,
          selected: undefined,
          message: `'count' must be a non-negative integer, got 1.5`,
        },
        {
          description: 'a row height of zero',
          count: 10,
          rowHeight: 0,
          selected: undefined,
          message: `'rowHeight' must be a positive finite number, got 0`,
        },
        {
          description: 'an infinite row height',
          count: 10,
          rowHeight: Infinity,
          selected: undefined,
          message: `'rowHeight' must be a positive finite number, got Infinity`,
        },
        {
          description: 'a negative selected row',
          count: 10,
          rowHeight: 20,
          selected: -1,
          message: `'selected' must be undefined or a non-negative integer, got -1`,
        },
        {
          description: 'a selected row that is not an integer',
          count: 10,
          rowHeight: 20,
          selected: Number.NaN,
          message: `'selected' must be undefined or a non-negative integer, got NaN`,
        },
      ];
      for (const { description, count, rowHeight, selected, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            await render(
              <VirtualList
                count={count}
                rowHeight={rowHeight}
                selected={selected}
                renderRow={() => undefined}
              />,
            );
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }
    });
  });
});
