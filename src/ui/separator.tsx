import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's separator (base-mira), fetched 2026-12-03. Its size
// classes are chosen from the orientation prop, where shadcn's match the
// orientation with data-horizontal and data-vertical, which win over a
// caller's width or height in className.

// The size classes of each orientation.
const ORIENTATION_CLASSES = {
  horizontal: 'h-px w-full',
  vertical: 'w-px self-stretch',
} as const;

/**
 * A line between two parts of a layout, Base UI's separator: horizontal, as
 * wide as its box, unless `orientation` says it is vertical, which makes it
 * as tall as the row it is in. It is 1 px thick, in the theme's border color.
 *
 * @param props The props of Base UI's separator, such as `orientation`.
 * @returns The separator.
 *
 * @example
 * <div className='flex h-4 items-center gap-2'>
 *   Chart
 *   <Separator orientation='vertical' />
 *   Table
 * </div>
 */
export function Separator({
  className,
  orientation = 'horizontal',
  ...props
}: StyledProps<SeparatorPrimitive.Props>): ReactNode {
  return (
    <SeparatorPrimitive
      data-slot='separator'
      orientation={orientation}
      className={cn('shrink-0 bg-border', ORIENTATION_CLASSES[orientation], className)}
      {...props}
    />
  );
}
