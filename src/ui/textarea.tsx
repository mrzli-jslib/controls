import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { BUTTON_GROUP_ITEM_BORDER, BUTTON_GROUP_ITEM_RADIUS_MD } from './button-group-item-classes';

// Adapted from shadcn's textarea (base-mira), fetched 2026-12-03, with less
// padding. The corners follow the theme's radius.

/**
 * A text field of several lines, in the look of an `Input`, its height growing
 * with its text from about three lines. It fills the width of its box unless a
 * class gives another, such as `w-96`.
 *
 * @param props The `<textarea>`'s props.
 * @returns The textarea.
 *
 * @example
 * <Textarea value={notes} onChange={(event) => { setNotes(event.target.value); }} />
 */
export function Textarea({ className, ...props }: ComponentProps<'textarea'>): ReactNode {
  return (
    <textarea
      data-slot='textarea'
      className={cn(
        'flex field-sizing-content min-h-16 w-full resize-none border border-input bg-input/20 px-2 py-1.5 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        BUTTON_GROUP_ITEM_RADIUS_MD,
        BUTTON_GROUP_ITEM_BORDER,
        className,
      )}
      {...props}
    />
  );
}
