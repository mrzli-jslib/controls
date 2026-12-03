import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's kbd (base-mira), fetched 2026-12-03. Its group takes
// the props of the <kbd> it renders, where shadcn's types say <div>.

/**
 * A key of the keyboard, or a key combination's part, as a small muted box.
 * Inside a `TooltipContent` it takes the tooltip's inverted colors. An icon in
 * it is 12 px unless it has a size class.
 *
 * @param props The `<kbd>`'s props.
 * @returns The key.
 *
 * @example
 * <Kbd>Esc</Kbd>
 */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>): ReactNode {
  return (
    <kbd
      data-slot='kbd'
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-xs bg-muted px-1 font-sans text-[0.625rem] font-medium text-muted-foreground select-none in-data-[slot=tooltip-content]:bg-background/20 in-data-[slot=tooltip-content]:text-background dark:in-data-[slot=tooltip-content]:bg-background/10 [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A row of `Kbd`s that make one shortcut, such as the keys of `Ctrl + K`.
 *
 * @param props The `<kbd>`'s props.
 * @returns The group.
 *
 * @example
 * <KbdGroup>
 *   <Kbd>Ctrl</Kbd>
 *   <Kbd>K</Kbd>
 * </KbdGroup>
 */
export function KbdGroup({ className, ...props }: ComponentProps<'kbd'>): ReactNode {
  return (
    <kbd
      data-slot='kbd-group'
      className={cn('inline-flex items-center gap-1', className)}
      {...props}
    />
  );
}
