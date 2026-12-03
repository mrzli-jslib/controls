import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { Button, type ButtonProps } from './button';
import { Input } from './input';

// Adapted from shadcn's input group (base-mira), fetched 2026-12-03: the parts
// that the fields of the command and the combobox share, internal to the
// library. A field renders Base UI's input group of its control as an
// InputGroup, through Base UI's render prop. The box shows its focus ring while
// the input in it has the focus, and its invalid look while that input is
// invalid, whatever the input's data-slot, where shadcn's selector misses the
// command's input. The box has no role of its own, which shadcn's sets to
// group, since Oxlint prefers a tag to that role and the controls render it
// through Base UI's part. An addon stands only at the start or the end of the
// line, and focuses no input on a click, and a button has only the icon-xs
// size, the ones the fields use. The corners follow the theme's radius.

/**
 * The box of a field with addons, such as an icon or buttons beside its input,
 * in the look of an `Input`, with its focus ring while the input has the focus.
 *
 * @param props The `<div>`'s props.
 * @returns The box.
 */
export function InputGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='input-group'
      className={cn(
        'group/input-group relative flex h-7 w-full min-w-0 items-center rounded-md border border-input bg-input/20 transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring/30 has-[input[aria-invalid=true]]:border-destructive has-[input[aria-invalid=true]]:ring-2 has-[input[aria-invalid=true]]:ring-destructive/20 dark:bg-input/30 dark:has-[input[aria-invalid=true]]:ring-destructive/40 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5',
        className,
      )}
      {...props}
    />
  );
}

// Where an addon stands on the field's line: before or after the input.
const INPUT_GROUP_ADDON_ALIGNS = ['inline-start', 'inline-end'] as const;
type InputGroupAddonAlign = (typeof INPUT_GROUP_ADDON_ALIGNS)[number];

// The classes of an addon by where it stands.
const ADDON_ALIGN_CLASSES = {
  'inline-start': 'order-first pl-2 has-[>button]:ml-[-0.275rem]',
  'inline-end': 'order-last pr-2 has-[>button]:mr-[-0.275rem]',
} as const satisfies Record<InputGroupAddonAlign, string>;

/** The props of `InputGroupAddon`: the `<div>`'s, and where it stands. */
interface InputGroupAddonProps extends ComponentProps<'div'> {
  readonly align: InputGroupAddonAlign;
}

/**
 * Muted content beside the input of an `InputGroup`, such as an icon or
 * buttons, before it or after it.
 *
 * @param props The `<div>`'s props, and where it stands.
 * @returns The addon.
 */
export function InputGroupAddon({ className, align, ...props }: InputGroupAddonProps): ReactNode {
  return (
    <div
      data-slot='input-group-addon'
      data-align={align}
      className={cn(
        "flex h-auto items-center justify-center gap-1 py-2 text-xs/relaxed font-medium text-muted-foreground select-none [&>svg:not([class*='size-'])]:size-3.5",
        ADDON_ALIGN_CLASSES[align],
        className,
      )}
      {...props}
    />
  );
}

/**
 * A small square ghost `Button` in an `InputGroupAddon`, for an icon.
 *
 * @param props The button's props, without its look and size.
 * @returns The button.
 */
export function InputGroupButton({
  className,
  ...props
}: Omit<ButtonProps, 'variant' | 'size'>): ReactNode {
  return (
    <Button
      variant='ghost'
      className={cn(
        'flex size-6 items-center gap-2 rounded-md p-0 text-xs/relaxed shadow-none has-[>svg]:p-0',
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
