import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva } from 'class-variance-authority';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { cn } from '../cn';
import type { ButtonGroupOrientation } from './button-group-orientations';
import { Separator } from './separator';

// Adapted from shadcn's button group (base-mira), fetched 2026-12-03. Its
// directions are listed in button-group-orientations.ts. The group's
// orientation is always set, as horizontal when left out, where shadcn's sets
// it only when given. The separator's classes follow its orientation prop,
// where shadcn's match data-horizontal and data-vertical, which win over a
// caller's width or height. The text's padding is the button's, 8 px where
// shadcn's is 10 px, and a corner follows the theme's radius.

const variantsOf = cva(
  "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-md [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          '*:data-slot:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-md! [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0',
        vertical:
          'flex-col *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-md! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0',
      } satisfies Record<ButtonGroupOrientation, string>,
    },
    defaultVariants: {
      orientation: 'horizontal',
    },
  },
);

/**
 * The props of `ButtonGroup`: the `<div>`'s, and its direction.
 *
 * @example
 * const props: ButtonGroupProps = { orientation: 'vertical' };
 */
export interface ButtonGroupProps extends ComponentProps<'div'> {
  /** The direction, `'horizontal'` when left out. */
  readonly orientation?: ButtonGroupOrientation;
}

/**
 * Buttons, and other controls such as an `Input` or a `ButtonGroupText`, joined
 * into one bar: their inner corners are square and they share their borders.
 * A `ButtonGroupSeparator` stands between two of them. A group in a group has
 * a gap from its sibling. It has the role `group`, which an `aria-label`
 * names.
 *
 * @param props The group's props.
 * @returns The group.
 *
 * @example
 * <ButtonGroup aria-label='Zoom'>
 *   <Button variant='outline'>-</Button>
 *   <Button variant='outline'>+</Button>
 * </ButtonGroup>
 */
export function ButtonGroup({
  className,
  orientation = 'horizontal',
  ...props
}: ButtonGroupProps): ReactNode {
  return (
    <div
      // A bar of buttons, which an aria-label names only with a role: a
      // <fieldset> would bring a form's group, its default styles and a
      // disabled state that reaches its buttons.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      data-slot='button-group'
      data-orientation={orientation}
      className={cn(variantsOf({ orientation }), className)}
      {...props}
    />
  );
}

/**
 * The props of `ButtonGroupText`: a `<div>`'s, with Base UI's `render` prop.
 *
 * @example
 * const props: ButtonGroupTextProps = { children: 'https://' };
 */
export type ButtonGroupTextProps = useRender.ComponentProps<'div'>;

/**
 * Text in a `ButtonGroup`, in a box like a button's that has the muted
 * background. It is a `<div>`; its `render` prop renders it as another
 * element, such as a `<label>`.
 *
 * @param props The text's props.
 * @returns The text.
 *
 * @example
 * <ButtonGroup>
 *   <ButtonGroupText>https://</ButtonGroupText>
 *   <Input aria-label='Address' />
 * </ButtonGroup>
 */
export function ButtonGroupText({
  className,
  render,
  ...props
}: ButtonGroupTextProps): ReactElement {
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn(
          "flex items-center gap-2 rounded-md border border-border bg-muted px-2 text-xs/relaxed font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'button-group-text' },
  });
}

/**
 * A line between two parts of a `ButtonGroup`, a `Separator` in the input
 * color that is vertical in a horizontal group, which is its default.
 *
 * @param props The separator's props, such as `orientation`.
 * @returns The separator.
 *
 * @example
 * <ButtonGroup>
 *   <Button variant='secondary'>Save</Button>
 *   <ButtonGroupSeparator />
 *   <Button variant='secondary'>Discard</Button>
 * </ButtonGroup>
 */
export function ButtonGroupSeparator({
  className,
  orientation = 'vertical',
  ...props
}: ComponentProps<typeof Separator>): ReactNode {
  return (
    <Separator
      data-slot='button-group-separator'
      orientation={orientation}
      className={cn(
        'relative self-stretch bg-input',
        orientation === 'horizontal' ? 'mx-px w-auto' : 'my-px h-auto',
        className,
      )}
      {...props}
    />
  );
}
