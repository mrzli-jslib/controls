import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's checkbox (base-mira), fetched 2026-12-03. The corners
// follow the theme's radius, rounded-xs in place of 4 px. It dims while
// disabled through data-disabled: as well, since its element is a <span>,
// which the disabled: variant does not match.

/**
 * A checkbox, Base UI's: an element with the checkbox's role, which shows a
 * check mark while checked. It is named by a `<label>` around it, or by
 * `aria-label`.
 *
 * @param props The checkbox's props: Base UI's checkbox root's, such as
 * `checked`, `defaultChecked` and `onCheckedChange`.
 * @returns The checkbox.
 *
 * @example
 * <label className='flex items-center gap-1.5'>
 *   <Checkbox checked={shown} onCheckedChange={setShown} />
 *   Show the grid
 * </label>
 */
export function Checkbox({
  className,
  ...props
}: StyledProps<CheckboxPrimitive.Root.Props>): ReactNode {
  return (
    <CheckboxPrimitive.Root
      data-slot='checkbox'
      className={cn(
        'peer relative flex size-4 shrink-0 items-center justify-center rounded-xs border border-input transition-shadow outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:data-checked:bg-primary',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot='checkbox-indicator'
        className='grid place-content-center text-current transition-none [&>svg]:size-3.5'
      >
        <Check />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
