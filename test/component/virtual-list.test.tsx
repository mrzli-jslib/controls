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
}

// A box 100 px tall.
function List({ count, selected, rowClassName }: ListProps): ReactNode {
  return (
    <VirtualList
      className='h-[100px]'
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

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly count: number;
        readonly rowHeight: number;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'a negative count',
          count: -1,
          rowHeight: 20,
          message: `'count' must be a non-negative integer, got -1`,
        },
        {
          description: 'a count that is not an integer',
          count: 1.5,
          rowHeight: 20,
          message: `'count' must be a non-negative integer, got 1.5`,
        },
        {
          description: 'a row height of zero',
          count: 10,
          rowHeight: 0,
          message: `'rowHeight' must be a positive finite number, got 0`,
        },
        {
          description: 'an infinite row height',
          count: 10,
          rowHeight: Infinity,
          message: `'rowHeight' must be a positive finite number, got Infinity`,
        },
      ];
      for (const { description, count, rowHeight, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            await render(
              <VirtualList
                count={count}
                rowHeight={rowHeight}
                selected={undefined}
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
