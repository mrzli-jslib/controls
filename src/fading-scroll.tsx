import {
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';

import { cn } from './cn';
import { type EdgeFades, edgeFadesOf, isSameFades, NO_FADES } from './edge-fades';

/**
 * The props of `FadingScroll`.
 *
 * @example
 * const props: FadingScrollProps = { className: 'min-h-0 flex-1', children: rows };
 */
export interface FadingScrollProps {
  /** The box's size and place, such as `min-h-0 flex-1` in a column. */
  readonly className?: string;
  /** The content that the box scrolls. */
  readonly children: ReactNode;
}

/**
 * A box that scrolls its content up and down, its top edge fading out while
 * some of the content is above what it shows and its bottom edge while some is
 * below. The fades are a mask on the box, so they show whatever is behind it,
 * and they also fade a table's heads that stick to its top. An element scrolled
 * into view, such as a selected row, stops clear of them.
 *
 * @param props The box's props.
 * @returns The box.
 *
 * @example
 * <FadingScroll className='min-h-0 flex-1'>
 *   {items.map((item) => <div key={item.id}>{item.name}</div>)}
 * </FadingScroll>
 */
export function FadingScroll({ className, children }: FadingScrollProps): ReactNode {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [fades, setFades] = useState<EdgeFades>(NO_FADES);

  // The fades follow the scroll and the sizes of the box and of its content,
  // such as rows added.
  useEffect(() => {
    const element = box.current;
    const inner = content.current;
    if (element === null || inner === null) {
      return undefined;
    }
    return followFades(element, inner, setFades);
  }, []);

  return (
    <div
      ref={box}
      data-fade-top={fades.top}
      data-fade-bottom={fades.bottom}
      className={cn(
        'scroll-py-[1.5em] overflow-y-auto [--fade-bottom:0px] [--fade-top:0px] data-[fade-bottom=true]:[--fade-bottom:1.5em] data-[fade-top=true]:[--fade-top:1.5em]',
        '[mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-top),black_calc(100%_-_var(--fade-bottom)),transparent)]',
        className,
      )}
    >
      <div ref={content}>{children}</div>
    </div>
  );
}

// Keeps the fades in step with the box's scroll and the sizes of the box and
// of its content, and gives the function that stops it. A ResizeObserver also
// reports each element once when it starts to observe it, which sets the
// first fades.
function followFades(
  element: HTMLElement,
  inner: HTMLElement,
  setFades: Dispatch<SetStateAction<EdgeFades>>,
): () => void {
  function follow(): void {
    const next = edgeFadesOf({
      scrollTop: element.scrollTop,
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
    });
    setFades((now) => (isSameFades(now, next) ? now : next));
  }
  const observer = new ResizeObserver(follow);
  observer.observe(element);
  observer.observe(inner);
  element.addEventListener('scroll', follow, { passive: true });
  return (): void => {
    observer.disconnect();
    element.removeEventListener('scroll', follow);
  };
}
