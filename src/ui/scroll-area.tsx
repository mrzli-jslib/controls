import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's scroll area (base-mira), fetched 2026-12-04: compact,
// with scrollbars 8 px wide, where shadcn's are 10 px, and the button's focus
// ring on the viewport. The thumb's corner follows the theme's radius, where
// shadcn's is rounded-full. A scrollbar's classes are chosen from its
// orientation in code, where shadcn's match data-horizontal and
// data-vertical. A vertical scrollbar has no height class, since Base UI
// stands it above the corner with its own insets. ScrollArea renders both
// scrollbars, so that content that overflows sideways gets a bar without the
// caller adding one, and Base UI keeps each in the page only while the
// viewport overflows in its direction, as its keepMounted prop documents. So
// shadcn's ScrollBar is internal, and a caller cannot style a scrollbar or
// keep it in the page. The children go in Base UI's content part, as Base
// UI's examples have it.

/**
 * A scroll area, Base UI's: a box whose content scrolls when it is larger than
 * the box, with scrollbars of its own, which look the same in every browser.
 * Give it a size, such as `h-48`, through `className`. The viewport can be
 * scrolled with the keyboard, which a ring shows. A scrollbar is there only
 * while the content overflows in its direction.
 *
 * @param props The props of Base UI's scroll area root, such as
 * `overflowEdgeThreshold`.
 * @returns The scroll area.
 *
 * @example
 * <ScrollArea className='h-48 w-64 border border-border'>
 *   <ul className='p-2'>
 *     <li>Apple</li>
 *     <li>Cherry</li>
 *   </ul>
 * </ScrollArea>
 */
export function ScrollArea({
  className,
  children,
  ...props
}: StyledProps<ScrollAreaPrimitive.Root.Props>): ReactNode {
  return (
    <ScrollAreaPrimitive.Root
      data-slot='scroll-area'
      className={cn('relative', className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot='scroll-area-viewport'
        className='size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring/30'
      >
        <ScrollAreaPrimitive.Content data-slot='scroll-area-content'>
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar orientation='vertical' />
      <ScrollBar orientation='horizontal' />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

type ScrollBarOrientation = 'horizontal' | 'vertical';

interface ScrollBarProps {
  readonly orientation: ScrollBarOrientation;
}

// The classes of a scrollbar at each orientation.
const SCROLLBAR_CLASSES = {
  horizontal: 'h-2 flex-col border-t border-t-transparent',
  vertical: 'w-2 border-l border-l-transparent',
} as const satisfies Record<ScrollBarOrientation, string>;

function ScrollBar({ orientation }: ScrollBarProps): ReactNode {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot='scroll-area-scrollbar'
      orientation={orientation}
      className={cn(
        'flex touch-none p-px transition-colors select-none',
        SCROLLBAR_CLASSES[orientation],
      )}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot='scroll-area-thumb'
        className='relative flex-1 rounded-md bg-border'
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}
