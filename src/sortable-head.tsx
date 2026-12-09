import { formatValue } from '@mrzli-jslib/inspect';
import { ArrowDown, ArrowUp } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { SORT_DIRECTIONS, type SortDirection } from './sort-directions';
import { Button, TableHead } from './ui';

/**
 * The props of `SortableHead`: a `TableHead`'s, without its `onClick` and
 * `aria-sort`, and the column's sort.
 *
 * @example
 * const props: SortableHeadProps = { direction: 'descending', onSort: () => { sortBy('weight'); } };
 */
export interface SortableHeadProps extends Omit<ComponentProps<'th'>, 'aria-sort' | 'onClick'> {
  /** The column's sort, which its arrow shows and `aria-sort` says. */
  readonly direction: SortDirection;
  /** Called when the head's button is pressed, by a click, or Enter or Space once it has the focus. */
  readonly onSort: () => void;
}

/**
 * A heading cell of a `Table` that sorts its column: a button, reachable with
 * Tab and pressed with Enter or Space, whose text is the head's, followed by an
 * arrow that points up for an ascending column and down for a descending one.
 * A column that is not sorted keeps the room of the arrow, so that the head
 * does not grow when it is sorted. The cell says the direction with
 * `aria-sort`. The page holds the sort and decides what a press does with it.
 *
 * @param props The `<th>`'s props, with the sort.
 * @returns The cell.
 * @throws {Error} When `direction` is not one of `SORT_DIRECTIONS`.
 *
 * @example
 * <SortableHead
 *   className='text-right'
 *   direction={sort.column === 'weight' ? sort.direction : 'none'}
 *   onSort={() => { setSort(nextSort(sort, 'weight')); }}
 * >
 *   Weight
 * </SortableHead>
 */
export function SortableHead({
  direction,
  onSort,
  children,
  ...props
}: SortableHeadProps): ReactNode {
  if (!SORT_DIRECTIONS.includes(direction)) {
    throw new Error(
      `'direction' must be one of ${SORT_DIRECTIONS.join(', ')}, got ${formatValue(direction)}`,
    );
  }
  return (
    <TableHead aria-sort={direction} {...props}>
      <Button variant='ghost' size='sm' className='-mx-2' onClick={onSort}>
        {children}
        <SortArrow direction={direction} />
      </Button>
    </TableHead>
  );
}

interface SortArrowProps {
  readonly direction: SortDirection;
}

function SortArrow({ direction }: SortArrowProps): ReactNode {
  const Arrow = direction === 'descending' ? ArrowDown : ArrowUp;
  return (
    <Arrow
      aria-hidden
      data-icon='inline-end'
      className={direction === 'none' ? 'invisible' : undefined}
    />
  );
}
