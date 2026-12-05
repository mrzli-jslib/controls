import { Input as InputPrimitive } from '@base-ui/react/input';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import { BUTTON_GROUP_ITEM_BORDER, BUTTON_GROUP_ITEM_RADIUS_MD } from './button-group-item-classes';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's input (base-mira), fetched 2026-12-03. The corners
// follow the theme's radius.

/**
 * A text field, Base UI's input, as tall as a `Button`. It fills the width of
 * its box unless a class gives another, such as a number's `w-16`.
 *
 * @param props The input's props: Base UI's, which are the `<input>`'s.
 * @returns The input.
 *
 * @example
 * <Input value={name} onChange={(event) => { setName(event.target.value); }} />
 */
export function Input({ className, ...props }: StyledProps<InputPrimitive.Props>): ReactNode {
  return (
    <InputPrimitive
      data-slot='input'
      className={cn(
        'h-7 w-full min-w-0 border border-input bg-input/20 px-2 py-0.5 text-sm transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs/relaxed file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        BUTTON_GROUP_ITEM_RADIUS_MD,
        BUTTON_GROUP_ITEM_BORDER,
        className,
      )}
      {...props}
    />
  );
}
