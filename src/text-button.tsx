import type { ComponentProps, ReactNode } from 'react';

import { cn } from './cn';

/**
 * The props of `TextButton`: a `<button>`'s, without its `type`, which is
 * always `'button'`.
 *
 * @example
 * const props: TextButtonProps = { title: 'Show its details', onClick: () => { show('apple'); } };
 */
export type TextButtonProps = Omit<ComponentProps<'button'>, 'type'>;

/**
 * A button that reads as the text around it, such as a name in a table cell
 * that shows its details: it takes the text's font and color, the pointer on
 * hover, and an underline while hovered, both only while it is enabled. It is never a form's submit button.
 *
 * @param props The `<button>`'s props.
 * @returns The button.
 *
 * @example
 * <TextButton title='Show its details' onClick={() => { show('apple'); }}>Apple</TextButton>
 */
export function TextButton({ className, ...props }: TextButtonProps): ReactNode {
  return (
    <button
      type='button'
      className={cn('enabled:cursor-pointer enabled:hover:underline', className)}
      {...props}
    />
  );
}
