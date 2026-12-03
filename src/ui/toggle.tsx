import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import type { ReactNode } from 'react';

import type { StyledProps } from './styled-props';
import { type ToggleSize, type ToggleVariant, toggleVariants } from './toggle-variants';

// Adapted from shadcn's toggle (base-mira), fetched 2026-12-03. Its looks and
// sizes are in toggle-variants.ts.

/**
 * The props of `Toggle`: Base UI's toggle's, with its look and its size.
 *
 * @example
 * const props: ToggleProps<string> = { variant: 'outline', size: 'sm', children: 'Bold' };
 */
export interface ToggleProps<TValue extends string = string> extends StyledProps<
  TogglePrimitive.Props<TValue>
> {
  /** The look, `'default'` (plain) when left out. */
  readonly variant?: ToggleVariant;
  /** The size, `'default'` when left out. */
  readonly size?: ToggleSize;
}

/**
 * A toggle, Base UI's: a button that is pressed or not, which a click or the
 * space key changes, in one of the looks and sizes of `toggleVariants`. It
 * is named by its content, or by `aria-label`, such as for an icon.
 *
 * @template TValue The type of the toggle's value in a group.
 * @param props The toggle's props: Base UI's toggle's, such as `pressed`,
 * `defaultPressed` and `onPressedChange`, with the look and the size.
 * @returns The toggle.
 * @throws {Error} When `variant` is not one of `TOGGLE_VARIANTS`, or `size`
 * not one of `TOGGLE_SIZES`.
 *
 * @example
 * <Toggle aria-label='Bold' pressed={bold} onPressedChange={setBold}>
 *   <Bold />
 * </Toggle>
 */
export function Toggle<TValue extends string = string>({
  className,
  variant,
  size,
  ...props
}: ToggleProps<TValue>): ReactNode {
  return (
    <TogglePrimitive
      data-slot='toggle'
      className={toggleVariants({ variant, size, className })}
      {...props}
    />
  );
}
