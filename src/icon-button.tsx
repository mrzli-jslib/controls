import type { ReactNode } from 'react';

import { cn } from './cn';
import type { IconButtonSize } from './icon-button-sizes';
import { Button, type ButtonProps } from './ui';

/**
 * The props of `IconButton`: a `Button`'s, with a square size, its icon, the
 * title that says what it does, and a shorter name when the title is long.
 *
 * @example
 * const props: IconButtonProps = { title: 'Delete the list', icon: <Trash2 />, danger: true };
 */
export interface IconButtonProps extends Omit<ButtonProps, 'size' | 'title' | 'children'> {
  /** The square's size, `'icon'` (as tall as an `Input`) when left out. */
  readonly size?: IconButtonSize;
  /** What the button does, shown as its tooltip, and its accessible name unless `label` gives one. */
  readonly title: string;
  /** The accessible name where the title is longer, such as `'Edit'` for `'Edit the settings (E)'`. */
  readonly label?: string;
  /** The icon, such as one of `lucide-react`'s. */
  readonly icon: ReactNode;
  /** Whether the button deletes something, which shows it in the destructive color under the pointer. */
  readonly danger?: boolean;
}

/**
 * A square `Button` that shows only an icon, its title saying what it does, as
 * its tooltip and its accessible name. It is outlined unless `variant` gives
 * another look.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`, as `Button` does.
 *
 * @example
 * <IconButton title='Delete the list' icon={<Trash2 />} danger onClick={remove} />
 */
export function IconButton({
  title,
  label,
  icon,
  danger = false,
  variant = 'outline',
  size = 'icon',
  className,
  ...props
}: IconButtonProps): ReactNode {
  return (
    <Button
      variant={variant}
      size={size}
      title={title}
      aria-label={label ?? title}
      className={cn(danger && 'hover:text-destructive', className)}
      {...props}
    >
      {icon}
    </Button>
  );
}
