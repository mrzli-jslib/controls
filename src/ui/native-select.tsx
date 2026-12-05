import { ChevronDown } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { BUTTON_GROUP_ITEM_BORDER, BUTTON_GROUP_ITEM_RADIUS_MD } from './button-group-item-classes';
import type { NativeSelectSize } from './native-select-sizes';

// Adapted from shadcn's native select (base-mira), fetched 2026-12-03. Its
// sizes are a list, in native-select-sizes.ts. The corners follow the theme's
// radius. In a ButtonGroup, the <select> takes the corners and borders that
// the group sets on the box, which shadcn's group squares without effect.

/**
 * The props of `NativeSelect`: the `<select>`'s, with its size.
 *
 * @example
 * const props: NativeSelectProps = { size: 'sm', defaultValue: 'height' };
 */
export interface NativeSelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  /** The size, `'default'` when left out. */
  readonly size?: NativeSelectSize;
}

/**
 * The browser's `<select>`, in the look of an `Input`, with an arrow drawn over
 * it. Its options are `NativeSelectOption`s, which the browser shows in its own
 * list. `className` goes to the box around the select, such as a width.
 *
 * @param props The select's props.
 * @returns The select in its box.
 *
 * @example
 * <NativeSelect value={unit} onChange={(event) => { setUnit(event.target.value); }}>
 *   <NativeSelectOption value='day'>Day</NativeSelectOption>
 *   <NativeSelectOption value='week'>Week</NativeSelectOption>
 * </NativeSelect>
 */
export function NativeSelect({
  className,
  size = 'default',
  ...props
}: NativeSelectProps): ReactNode {
  return (
    <div
      className={cn(
        'group/native-select relative w-fit has-[select:disabled]:opacity-50',
        className,
      )}
      data-slot='native-select-wrapper'
      data-size={size}
    >
      <select
        data-slot='native-select'
        data-size={size}
        // The box is the group's child, so the <select> takes the group's
        // variables from it, which don't inherit on their own.
        className={cn(
          'h-7 w-full min-w-0 appearance-none border border-input bg-input/20 py-0.5 pr-6 pl-2 text-xs/relaxed transition-colors outline-none select-none [--button-group-border-l:inherit] [--button-group-border-t:inherit] [--button-group-radius-bl:inherit] [--button-group-radius-br:inherit] [--button-group-radius-tl:inherit] [--button-group-radius-tr:inherit] selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 data-[size=sm]:h-6 data-[size=sm]:text-[0.625rem] dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
          BUTTON_GROUP_ITEM_RADIUS_MD,
          BUTTON_GROUP_ITEM_BORDER,
        )}
        {...props}
      />
      <ChevronDown
        className='pointer-events-none absolute top-1/2 right-1.5 size-3.5 -translate-y-1/2 text-muted-foreground select-none group-data-[size=sm]/native-select:size-3 group-data-[size=sm]/native-select:-translate-y-[calc(--spacing(1.25))]'
        aria-hidden='true'
        data-slot='native-select-icon'
      />
    </div>
  );
}

/**
 * An option of a `NativeSelect`, in the colors the browser gives its own list,
 * so that it stays readable in the dark theme.
 *
 * @param props The `<option>`'s props.
 * @returns The option.
 *
 * @example
 * <NativeSelectOption value='day'>Day</NativeSelectOption>
 */
export function NativeSelectOption({ className, ...props }: ComponentProps<'option'>): ReactNode {
  return (
    <option
      data-slot='native-select-option'
      className={cn('bg-[Canvas] text-[CanvasText]', className)}
      {...props}
    />
  );
}

/**
 * A group of options of a `NativeSelect`, under its label.
 *
 * @param props The `<optgroup>`'s props.
 * @returns The group.
 *
 * @example
 * <NativeSelectOptGroup label='Calendar'>
 *   <NativeSelectOption value='day'>Day</NativeSelectOption>
 * </NativeSelectOptGroup>
 */
export function NativeSelectOptGroup({
  className,
  ...props
}: ComponentProps<'optgroup'>): ReactNode {
  return (
    <optgroup
      data-slot='native-select-optgroup'
      className={cn('bg-[Canvas] text-[CanvasText]', className)}
      {...props}
    />
  );
}
