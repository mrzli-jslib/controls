import type { ReactNode } from 'react';

import { cn } from './cn';

/**
 * The props of `Heading`.
 *
 * @example
 * const props: HeadingProps = { children: '12/40', title: '12 undecided of 40' };
 */
export interface HeadingProps {
  /** The heading's text. */
  readonly children: ReactNode;
  /** What the heading's text leaves out, shown under the pointer. */
  readonly title?: string;
  /** Its place in the page's layout, such as a margin. */
  readonly className?: string;
}

/**
 * A screen's or a panel's heading, an `<h2>`: small and muted, as a group's
 * label, with no margin of its own.
 *
 * @param props The heading's props.
 * @returns The heading.
 *
 * @example
 * <Heading className='mb-1'>Watch list</Heading>
 */
export function Heading({ children, title, className }: HeadingProps): ReactNode {
  return (
    <h2 title={title} className={cn('m-0 text-xs font-medium text-muted-foreground', className)}>
      {children}
    </h2>
  );
}
