import { Radio as RadioPrimitive } from '@base-ui/react/radio';
import { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's radio-group (base-mira), fetched 2026-12-03. The item
// and its dot have corners that follow the theme's radius, where shadcn's are
// rounded-full, a focus and invalid ring like the button's, and dim while
// disabled through data-disabled:.

/**
 * A group of radio buttons of which one is selected, Base UI's: an element
 * with the radiogroup role, in a column, whose `RadioGroupItem`s the arrow
 * keys move between. It is named by `aria-label` or `aria-labelledby`.
 *
 * @template TValue The type of the items' values.
 * @param props The group's props: Base UI's radio group's, such as `value`,
 * `defaultValue` and `onValueChange`, whose value is the `value` of the
 * selected item.
 * @returns The group.
 *
 * @example
 * <RadioGroup aria-label='Order type' value={type} onValueChange={setType}>
 *   <label className='flex items-center gap-1.5'>
 *     <RadioGroupItem value='limit' />
 *     Limit
 *   </label>
 *   <label className='flex items-center gap-1.5'>
 *     <RadioGroupItem value='market' />
 *     Market
 *   </label>
 * </RadioGroup>
 */
export function RadioGroup<TValue>({
  className,
  ...props
}: StyledProps<RadioGroupPrimitive.Props<TValue>>): ReactNode {
  return (
    <RadioGroupPrimitive
      data-slot='radio-group'
      className={cn('grid w-full gap-2', className)}
      {...props}
    />
  );
}

/**
 * A radio button of a `RadioGroup`, Base UI's: an element with the radio role
 * and a dot while it is selected. It is named by a `<label>` around it, or by
 * `aria-label`.
 *
 * @template TValue The type of the item's value.
 * @param props The item's props: Base UI's radio root's, such as `value`,
 * which the group's value is when this item is selected.
 * @returns The item.
 *
 * @example
 * <RadioGroupItem value='limit' aria-label='Limit' />
 */
export function RadioGroupItem<TValue>({
  className,
  ...props
}: StyledProps<RadioPrimitive.Root.Props<TValue>>): ReactNode {
  return (
    <RadioPrimitive.Root
      data-slot='radio-group-item'
      className={cn(
        'group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-lg border border-input outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:data-checked:bg-primary',
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot='radio-group-indicator'
        className='flex size-4 items-center justify-center'
      >
        <span className='absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-primary-foreground' />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}
