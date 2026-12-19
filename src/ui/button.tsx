import { Button as ButtonPrimitive } from '@base-ui/react/button';
import type { ReactNode } from 'react';

import { type ButtonSize, type ButtonVariant, buttonVariants } from './button-variants';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's button (base-mira), fetched 2026-12-03. Its looks and
// sizes are in button-variants.ts.

/**
 * The props of `Button`: Base UI's button's, with its look and its size.
 *
 * @example
 * const props: ButtonProps = { variant: 'outline', size: 'sm', children: 'Save' };
 */
export interface ButtonProps extends StyledProps<ButtonPrimitive.Props> {
  /** The look, `'default'` (filled with the primary color) when left out. */
  readonly variant?: ButtonVariant;
  /** The size, `'default'` (as tall as an `Input`) when left out. */
  readonly size?: ButtonSize;
}

/**
 * A button, Base UI's, in one of the looks and sizes of `buttonVariants`. It
 * is a plain button, not a form's submit button, unless `type` says so. Its
 * `render` prop renders it as another element that takes a button's role, such
 * as a `<div>` with `nativeButton={false}`. A link that looks like a button is
 * an `<a>` with the classes of `buttonVariants`, since a link keeps its own
 * role. While pressed, it moves its content 1px down and keeps its box. Its
 * vertical padding is set through `--button-py`, as `buttonVariants` says,
 * such as `className='h-auto [--button-py:8px]'`, not with `py-*`.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <Button variant='outline' onClick={save}>Save</Button>
 */
export function Button({ className, variant, size, ...props }: ButtonProps): ReactNode {
  return (
    <ButtonPrimitive
      data-slot='button'
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
