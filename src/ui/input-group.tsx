import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { Button, type ButtonProps } from './button';
import { BUTTON_GROUP_ITEM_BORDER, BUTTON_GROUP_ITEM_RADIUS_MD } from './button-group-item-classes';
import { Input } from './input';
import type { InputGroupAlign } from './input-group-addon-aligns';
import type { InputGroupButtonSize } from './input-group-button-sizes';
import { Textarea } from './textarea';

// Adapted from shadcn's input group (base-mira), fetched 2026-12-03. The box
// shows its focus ring while the input or textarea in it has the focus, and its
// invalid look while one is invalid, whatever its data-slot, where shadcn's
// focus selector matches only the data-slot input-group-control, which misses
// the command's input, and its invalid selector matches any data-slot, which
// is narrowed here to input and textarea. The box renders data-disabled only
// while it is disabled, where React would render data-disabled={false} as
// "false". A disabled box dims each part of its addons once: a button dims
// itself while it is disabled, and an addon dims what is not a button, where
// shadcn's addon dims as a whole, buttons too. Beside an addon above or below
// it, the input has 8 px of padding on its other side, where shadcn's has
// 12 px. An addon has no role='group', which shadcn's sets: it has no name,
// and the box is the field's group. An addon's kbd and a button's corners
// follow the theme's radius. The sizes of a button and the places of an addon
// are in input-group-button-sizes.ts and input-group-addon-aligns.ts.

// The classes of an addon by where it stands.
const ADDON_ALIGN_CLASSES = {
  'inline-start': 'order-first pl-2 has-[>button]:ml-[-0.275rem] has-[>kbd]:ml-[-0.275rem]',
  'inline-end': 'order-last pr-2 has-[>button]:mr-[-0.275rem] has-[>kbd]:mr-[-0.275rem]',
  'block-start':
    'order-first w-full justify-start px-2 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2',
  'block-end':
    'order-last w-full justify-start px-2 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2',
} as const satisfies Record<InputGroupAlign, string>;

// The classes of a button by its size.
const BUTTON_SIZE_CLASSES = {
  xs: "h-5 gap-1 rounded-sm px-1 [&>svg:not([class*='size-'])]:size-3",
  sm: 'gap-1',
  'icon-xs': 'size-6 p-0 has-[>svg]:p-0',
  'icon-sm': 'size-7 p-0 has-[>svg]:p-0',
} as const satisfies Record<InputGroupButtonSize, string>;

/**
 * The props of `InputGroup`: the `<div>`'s, and whether it looks disabled.
 *
 * @example
 * const props: InputGroupProps = { 'data-disabled': true, 'aria-label': 'Price' };
 */
export interface InputGroupProps extends ComponentProps<'div'> {
  /**
   * Whether the box looks disabled, which dims its addons: `''`, as Base UI's
   * fields set it while they are disabled, `true` or `'true'`. It disables
   * none of the parts, so a caller also disables its input and its buttons.
   * The attribute is left out for `false` and `'false'`, as when this is left
   * out.
   */
  readonly 'data-disabled'?: boolean | '' | 'true' | 'false';
}

/**
 * The box of a field with addons, such as an icon or buttons beside its input,
 * in the look of an `Input`, with its focus ring while the input in it has the
 * focus. It has the role `group`, which an `aria-label` names. Its parts are
 * an `InputGroupInput` or `InputGroupTextarea`, and `InputGroupAddon`s with an
 * `InputGroupButton` or an `InputGroupText`. Base UI's fields, such as a
 * combobox's, render their input group as this one, through their `render`
 * prop, and mark it with `data-disabled` while they are disabled.
 *
 * @param props The `<div>`'s props, and whether it looks disabled.
 * @returns The box.
 *
 * @example
 * <InputGroup className='w-64'>
 *   <InputGroupInput aria-label='Symbol' placeholder='Symbol' />
 *   <InputGroupAddon align='inline-end'>
 *     <InputGroupText>USD</InputGroupText>
 *   </InputGroupAddon>
 * </InputGroup>
 */
export function InputGroup({
  className,
  'data-disabled': disabled,
  ...props
}: InputGroupProps): ReactNode {
  return (
    <div
      // A group of a field and its addons, which an aria-label names only with
      // a role: a <fieldset> would bring a form's group, its default styles
      // and a disabled state that reaches its controls.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      data-slot='input-group'
      data-disabled={disabled === false || disabled === 'false' ? undefined : disabled}
      className={cn(
        'group/input-group relative flex h-7 w-full min-w-0 items-center border border-input bg-input/20 transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-[:is(input,textarea):focus-visible]:border-ring has-[:is(input,textarea):focus-visible]:ring-2 has-[:is(input,textarea):focus-visible]:ring-ring/30 has-[:is(input,textarea)[aria-invalid=true]]:border-destructive has-[:is(input,textarea)[aria-invalid=true]]:ring-2 has-[:is(input,textarea)[aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30 dark:has-[:is(input,textarea)[aria-invalid=true]]:ring-destructive/40 has-[>[data-align=block-end]]:[&>input]:pt-2 has-[>[data-align=block-start]]:[&>input]:pb-2 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5',
        BUTTON_GROUP_ITEM_RADIUS_MD,
        BUTTON_GROUP_ITEM_BORDER,
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `InputGroupAddon`: the `<div>`'s, and where it stands.
 *
 * @example
 * const props: InputGroupAddonProps = { align: 'inline-end' };
 */
export interface InputGroupAddonProps extends ComponentProps<'div'> {
  /** Where it stands, `'inline-start'` when left out. */
  readonly align?: InputGroupAlign;
}

/**
 * Muted content beside the input of an `InputGroup`, such as an icon, text or
 * buttons, in a place of `INPUT_GROUP_ADDON_ALIGNS`. A click on it that is not
 * on a button focuses the group's input or textarea. Its icons are 14 px
 * unless they have a `size-*` class. In a disabled group, a disabled button
 * dims itself, and the addon dims as a whole when it holds no button, and
 * otherwise each of its elements that neither is nor holds a button, so text
 * beside a button goes in an `InputGroupText`.
 *
 * @param props The `<div>`'s props, and where it stands.
 * @returns The addon.
 *
 * @example
 * <InputGroupAddon align='inline-start'><Search /></InputGroupAddon>
 */
export function InputGroupAddon({
  className,
  align = 'inline-start',
  onClick,
  ...props
}: InputGroupAddonProps): ReactNode {
  return (
    // A click only helps the pointer, which gets the field's cursor over the
    // addon: the input is reachable by keyboard without it.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      data-slot='input-group-addon'
      data-align={align}
      className={cn(
        "flex h-auto cursor-text items-center justify-center gap-1 py-2 text-xs/relaxed font-medium text-muted-foreground select-none group-data-disabled/input-group:not-has-[button]:opacity-50 **:data-[slot=kbd]:rounded-sm **:data-[slot=kbd]:bg-muted-foreground/10 **:data-[slot=kbd]:px-1 **:data-[slot=kbd]:text-[0.625rem] group-data-disabled/input-group:[&:has(button)>:not(button,:has(button))]:opacity-50 [&>svg:not([class*='size-'])]:size-3.5",
        ADDON_ALIGN_CLASSES[align],
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) {
          return;
        }
        if (event.target instanceof Element && event.target.closest('button') !== null) {
          return;
        }
        event.currentTarget.parentElement?.querySelector<HTMLElement>('input, textarea')?.focus();
      }}
      {...props}
    />
  );
}

/**
 * The props of `InputGroupButton`: a `Button`'s, with a size of its own.
 *
 * @example
 * const props: InputGroupButtonProps = { size: 'icon-xs', 'aria-label': 'Clear' };
 */
export interface InputGroupButtonProps extends Omit<ButtonProps, 'size'> {
  /** The size, `'xs'` when left out. */
  readonly size?: InputGroupButtonSize;
}

/**
 * A small `Button` in an `InputGroupAddon`, a ghost one unless `variant` says
 * otherwise, in a size of `INPUT_GROUP_BUTTON_SIZES`.
 *
 * @param props The button's props, and its size.
 * @returns The button.
 *
 * @example
 * <InputGroupButton size='icon-xs' aria-label='Clear'><X /></InputGroupButton>
 */
export function InputGroupButton({
  className,
  variant = 'ghost',
  size = 'xs',
  ...props
}: InputGroupButtonProps): ReactNode {
  return (
    <Button
      data-size={size}
      variant={variant}
      className={cn(
        'flex items-center gap-2 rounded-md text-xs/relaxed shadow-none',
        BUTTON_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * Text in an `InputGroupAddon`, such as a unit or a prefix, in a muted color.
 * Its icons are 16 px unless they have a `size-*` class.
 *
 * @param props The `<span>`'s props.
 * @returns The text.
 *
 * @example
 * <InputGroupText>USD</InputGroupText>
 */
export function InputGroupText({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-xs/relaxed text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The `Input` of an `InputGroup`, without a box of its own, which fills the
 * line beside the addons.
 *
 * @param props The input's props.
 * @returns The input.
 *
 * @example
 * <InputGroupInput aria-label='Symbol' />
 */
export function InputGroupInput({ className, ...props }: ComponentProps<typeof Input>): ReactNode {
  return (
    <Input
      data-slot='input-group-control'
      className={cn(
        'flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The `Textarea` of an `InputGroup`, without a box of its own, which fills the
 * box beside the addons. The group grows with its text.
 *
 * @param props The `<textarea>`'s props.
 * @returns The textarea.
 *
 * @example
 * <InputGroupTextarea aria-label='Notes' />
 */
export function InputGroupTextarea({
  className,
  ...props
}: ComponentProps<typeof Textarea>): ReactNode {
  return (
    <Textarea
      data-slot='input-group-control'
      className={cn(
        'flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent',
        className,
      )}
      {...props}
    />
  );
}
