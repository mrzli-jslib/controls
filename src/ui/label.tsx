import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's label (base-mira), fetched 2026-12-03. It is a plain
// <label>, as shadcn's is, not a Base UI part. Beside shadcn's peer-disabled:
// classes, which match only an element that can be :disabled, it has the same
// as peer-data-disabled:, for a Base UI control, such as the checkbox, whose
// element is a <span> with data-disabled.

/**
 * A label of a field: a `<label>` in small, medium-weight text that the
 * pointer cannot select. It dims while the control it labels is disabled, when
 * that control comes before it among its siblings and has the `peer` class,
 * as a `Checkbox` has, or when a `group` around both has
 * `data-disabled='true'`. It names a control through `htmlFor`, or by wrapping
 * it.
 *
 * @param props The `<label>`'s props.
 * @returns The label.
 *
 * @example
 * <Label htmlFor='symbol'>Symbol</Label>
 * <Input id='symbol' />
 */
export function Label({ className, ...props }: ComponentProps<'label'>): ReactNode {
  return (
    // It is named and associated by its caller, through htmlFor or by wrapping.
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control
    <label
      data-slot='label'
      className={cn(
        'flex items-center gap-2 text-xs/relaxed leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}
