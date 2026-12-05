import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva } from 'class-variance-authority';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { cn } from '../cn';
import { BUTTON_GROUP_ITEM_BORDER, BUTTON_GROUP_ITEM_RADIUS_MD } from './button-group-item-classes';
import type { ButtonGroupOrientation } from './button-group-orientations';
import { Separator } from './separator';

// Adapted from shadcn's button group (base-mira), fetched 2026-12-03. Its
// directions are listed in button-group-orientations.ts. The group's
// orientation is always set, as horizontal when left out, where shadcn's sets
// it only when given. Its children take their joined corners and borders from
// variables that the group sets, so a caller's class on a child wins, where
// shadcn's child selectors win over it. The separator's classes follow its
// orientation prop, where shadcn's match data-horizontal and data-vertical,
// which win over a caller's width or height. The text's padding is the
// button's, 8 px where shadcn's is 10 px, and a corner follows the theme's
// radius.

// The group squares its children's inner corners and drops the border that a
// child shares with the one before it through variables that it sets on each
// child with a data-slot, and that the controls which can sit in a group read
// in their own classes (button-group-item-classes.ts), so that a caller's
// class on a child wins, where shadcn's child selectors set the corners and
// borders and win over it. A child's focus ring is raised above its
// neighbors', and an <input> fills the room left, through selectors in
// :where(), which a caller's class on the child beats. A group in a group
// gives the group a gap through a variable that a caller's gap replaces.
const variantsOf = cva(
  'flex w-fit items-stretch gap-(--button-group-gap) [--button-group-gap:0px] has-[>[data-slot=button-group]]:[--button-group-gap:--spacing(2)] [:where(&>*:focus-visible)]:relative [:where(&>*:focus-visible)]:z-10 [:where(&>input)]:flex-1',
  {
    variants: {
      orientation: {
        horizontal:
          '[&>[data-slot]:has(~[data-slot])]:[--button-group-radius-br:0px] [&>[data-slot]:has(~[data-slot])]:[--button-group-radius-tr:0px] [&>[data-slot]~[data-slot]]:[--button-group-border-l:0px] [&>[data-slot]~[data-slot]]:[--button-group-radius-bl:0px] [&>[data-slot]~[data-slot]]:[--button-group-radius-tl:0px]',
        vertical:
          'flex-col [&>[data-slot]:has(~[data-slot])]:[--button-group-radius-bl:0px] [&>[data-slot]:has(~[data-slot])]:[--button-group-radius-br:0px] [&>[data-slot]~[data-slot]]:[--button-group-border-t:0px] [&>[data-slot]~[data-slot]]:[--button-group-radius-tl:0px] [&>[data-slot]~[data-slot]]:[--button-group-radius-tr:0px]',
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
 * The controls that join are a `Button`, a `Toggle`, an `Input`, a `Textarea`,
 * a `SelectTrigger`, a `NativeSelect`, an `InputGroup` and a `ButtonGroupText`,
 * and a caller's class for a corner or a border on one wins over the group's,
 * except on a `NativeSelect`, whose class goes to its box. A
 * `ButtonGroupSeparator` stands between two of them. A group in a group has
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
          "flex items-center gap-2 border border-border bg-muted px-2 text-xs/relaxed font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          BUTTON_GROUP_ITEM_RADIUS_MD,
          BUTTON_GROUP_ITEM_BORDER,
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
