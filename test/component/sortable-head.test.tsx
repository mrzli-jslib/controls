import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { SORT_DIRECTIONS, type SortDirection } from '../../src/sort-directions';
import { SortableHead } from '../../src/sortable-head';
import { Table, TableHeader, TableRow } from '../../src/ui';

function renderHead(direction: SortDirection, onSort: () => void = () => undefined) {
  return render(
    <Table>
      <TableHeader>
        <TableRow>
          <SortableHead direction={direction} onSort={onSort}>
            Weight
          </SortableHead>
        </TableRow>
      </TableHeader>
    </Table>,
  );
}

describe('sortable-head', () => {
  describe('SortableHead()', () => {
    interface Example {
      readonly description: string;
      readonly input: SortDirection;
      readonly expectedArrow: 'arrow-up' | 'arrow-down';
      readonly expectedVisibility: 'visible' | 'hidden';
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'is not sorted, with its arrow out of sight',
        input: 'none',
        expectedArrow: 'arrow-up',
        expectedVisibility: 'hidden',
      },
      {
        description: 'is ascending, with an arrow up',
        input: 'ascending',
        expectedArrow: 'arrow-up',
        expectedVisibility: 'visible',
      },
      {
        description: 'is descending, with an arrow down',
        input: 'descending',
        expectedArrow: 'arrow-down',
        expectedVisibility: 'visible',
      },
    ];
    for (const { description, input, expectedArrow, expectedVisibility } of EXAMPLES) {
      it(`says its direction with aria-sort and shows it: ${description}`, async () => {
        const screen = await renderHead(input);
        await expect
          .element(screen.getByRole('cell', { name: 'Weight' }))
          .toHaveAttribute('aria-sort', input);
        const arrow = screen.container.querySelector<SVGElement>(`.lucide-${expectedArrow}`);
        await expect.element(arrow).toHaveStyle({ visibility: expectedVisibility });
      });
    }

    it('keeps its width whatever its direction', async () => {
      const widths = new Array<number>();
      for (const direction of SORT_DIRECTIONS) {
        const screen = await renderHead(direction);
        widths.push(screen.getByRole('cell').element().getBoundingClientRect().width);
        await screen.unmount();
      }
      expect(new Set(widths).size).toBe(1);
    });

    it('is a button that a click, Enter and Space press, reached with Tab', async () => {
      const onSort = vi.fn<() => void>();
      const screen = await renderHead('none', onSort);
      const button = screen.getByRole('button', { name: 'Weight' });
      await userEvent.tab();
      await expect.element(button).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      await button.click();
      expect(onSort).toHaveBeenCalledTimes(3);
    });

    it('passes the cell its own props, such as a class', async () => {
      const screen = await render(
        <Table>
          <TableHeader>
            <TableRow>
              <SortableHead className='text-right' direction='none' onSort={() => undefined}>
                Weight
              </SortableHead>
            </TableRow>
          </TableHeader>
        </Table>,
      );
      await expect.element(screen.getByRole('cell')).toHaveClass('text-right');
    });

    it('throws for a direction it does not know', async () => {
      const call = async () => {
        await render(
          // The direction is none of the list, to check the head's guard.
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          <SortableHead direction={'up' as SortDirection} onSort={() => undefined}>
            Weight
          </SortableHead>,
        );
      };
      const message = `'direction' must be one of none, ascending, descending, got "up"`;
      await expect(call()).rejects.toThrow(new Error(message));
    });
  });
});
