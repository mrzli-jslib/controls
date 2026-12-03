import { formatValue } from '@mrzli-jslib/inspect';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { cn } from './cn';
import { type RowWindow, scrollTopToReveal, windowOf } from './virtual-window';

// The rows drawn beyond each edge of the box, so that a quick scroll shows no
// gap.
const OVERSCAN = 5;

/**
 * The props of `VirtualList`.
 *
 * @example
 * const props: VirtualListProps = { count: 100_000, rowHeight: 24, renderRow: (index) => `Row ${index}`, selected: undefined };
 */
export interface VirtualListProps {
  /** The number of rows, a non-negative integer. */
  readonly count: number;
  /** The height of every row, in pixels, a positive number. */
  readonly rowHeight: number;
  /** Renders a row's content, called only while the row is on screen or near it. */
  readonly renderRow: (index: number) => ReactNode;
  /** The selected row, kept in view when it changes, or `undefined` for none. */
  readonly selected: number | undefined;
  /** The box's size and place, such as `min-h-0 flex-1` in a column. */
  readonly className?: string;
  /** The classes of each row's box, such as its look while selected, `data-[state=selected]:bg-muted` by default. */
  readonly rowClassName?: string;
}

/**
 * A list of rows that are all one height, which draws only those on screen and
 * a few beyond them, so that a list of 100,000 rows scrolls as smoothly as one
 * of ten. It scrolls inside its box, whose height the caller gives. Each row is
 * a box of the row height, with `data-state='selected'` and the muted
 * background while selected. When the selected row changes, the list scrolls
 * it into view by the least distance.
 *
 * @param props The list's props.
 * @returns The list.
 * @throws {Error} When `count` is not a non-negative integer, or `rowHeight`
 * not a positive finite number.
 *
 * @example
 * <VirtualList
 *   className='min-h-0 flex-1'
 *   count={items.length}
 *   rowHeight={24}
 *   selected={selected}
 *   renderRow={(index) => <div className='px-2'>{items[index]?.name}</div>}
 * />
 */
export function VirtualList({
  count,
  rowHeight,
  renderRow,
  selected,
  className,
  rowClassName,
}: VirtualListProps): ReactNode {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new Error(`'count' must be a non-negative integer, got ${formatValue(count)}`);
  }
  if (!Number.isFinite(rowHeight) || rowHeight <= 0) {
    throw new Error(`'rowHeight' must be a positive finite number, got ${formatValue(rowHeight)}`);
  }

  const box = useRef<HTMLDivElement>(null);
  const [{ first, end }, setWindow] = useState<RowWindow>({ first: 0, end: 0 });

  // The window follows the scroll, the box's size and the list's rows. A
  // ResizeObserver also reports the box once when it starts to observe it,
  // which sets the first window. A scroll within the same rows renders
  // nothing.
  useEffect(() => {
    const element = box.current;
    if (element === null) {
      return undefined;
    }
    function follow(): void {
      if (element === null) {
        return;
      }
      const next = windowOf({
        scrollTop: element.scrollTop,
        viewportHeight: element.clientHeight,
        rowHeight,
        count,
        overscan: OVERSCAN,
      });
      setWindow((now) => (now.first === next.first && now.end === next.end ? now : next));
    }
    const observer = new ResizeObserver(follow);
    observer.observe(element);
    element.addEventListener('scroll', follow, { passive: true });
    return (): void => {
      observer.disconnect();
      element.removeEventListener('scroll', follow);
    };
  }, [rowHeight, count]);

  // The selected row comes into view when the selection changes, such as by a
  // key that the page handles.
  useEffect(() => {
    const element = box.current;
    if (element === null || selected === undefined) {
      return;
    }
    const target = scrollTopToReveal({
      scrollTop: element.scrollTop,
      viewportHeight: element.clientHeight,
      rowHeight,
      index: selected,
    });
    if (target !== undefined) {
      element.scrollTop = target;
    }
  }, [selected, rowHeight]);

  const rows: ReactNode[] = [];
  for (let index = first; index < end; index += 1) {
    rows.push(
      <div
        key={index}
        data-state={index === selected ? 'selected' : undefined}
        className={cn('absolute inset-x-0 data-[state=selected]:bg-muted', rowClassName)}
        style={{ top: index * rowHeight, height: rowHeight }}
      >
        {renderRow(index)}
      </div>,
    );
  }

  return (
    <div ref={box} className={cn('overflow-y-auto', className)}>
      <div className='relative' style={{ height: count * rowHeight }}>
        {rows}
      </div>
    </div>
  );
}
