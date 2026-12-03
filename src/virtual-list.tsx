import { formatValue } from '@mrzli-jslib/inspect';
import {
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';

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
  /**
   * The selected row, a non-negative integer, kept in view when it or the rows
   * change, or `undefined` for none. A row past the list's end, such as one
   * whose rows are still loading, comes into view once the list has it.
   */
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
 * background while selected. When the selected row or the rows change, the
 * list scrolls the selected row into view by the least distance.
 *
 * @param props The list's props.
 * @returns The list.
 * @throws {Error} When `count` is not a non-negative integer, `rowHeight` not
 * a positive finite number, or `selected` neither `undefined` nor a
 * non-negative integer.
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
  if (selected !== undefined && (!Number.isSafeInteger(selected) || selected < 0)) {
    throw new Error(
      `'selected' must be undefined or a non-negative integer, got ${formatValue(selected)}`,
    );
  }

  const box = useRef<HTMLDivElement>(null);
  const [{ first, end }, setWindow] = useState<RowWindow>({ first: 0, end: 0 });

  // The window follows the scroll, the box's size and the list's rows.
  useEffect(() => {
    const element = box.current;
    if (element === null) {
      return undefined;
    }
    return followWindow(element, rowHeight, count, setWindow);
  }, [rowHeight, count]);

  // The selected row comes into view when the selection changes, such as by a
  // key that the page handles, and when the rows change, such as when the rows
  // of a selection kept from before arrive.
  useEffect(() => {
    const element = box.current;
    if (element === null || selected === undefined || selected >= count) {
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
  }, [selected, rowHeight, count]);

  // The window is the one of the rows before a change until the box reports
  // again, so it may reach past a list that has shrunk.
  const drawnEnd = Math.min(end, count);
  const rows: ReactNode[] = [];
  for (let index = first; index < drawnEnd; index += 1) {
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

// Keeps the window of the rows to draw in step with the box's scroll and size,
// and gives the function that stops it. A ResizeObserver also reports the box
// once when it starts to observe it, which sets the first window. A scroll
// within the same rows sets the same window, which renders nothing.
function followWindow(
  element: HTMLElement,
  rowHeight: number,
  count: number,
  setWindow: Dispatch<SetStateAction<RowWindow>>,
): () => void {
  function follow(): void {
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
}
