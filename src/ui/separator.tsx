import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's separator (base-mira), fetched 2026-12-03. Its
// orientation is matched by Base UI's documented data-orientation attribute,
// where shadcn's classes use data-horizontal and data-vertical.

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
      className={cn(
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch',
        className,
      )}
      {...props}
    />
  );
}
