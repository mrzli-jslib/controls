import { formatValue } from '@mrzli-jslib/inspect';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's aspect ratio (base-mira), fetched 2026-12-03. It
// checks its ratio, and keeps a caller's style beside the ratio's variable,
// where shadcn's replaces it.

/**
 * The props of `AspectRatio`: the `<div>`'s, and the ratio of its width to its
 * height.
 *
 * @example
 * const props: AspectRatioProps = { ratio: 16 / 9 };
 */
export interface AspectRatioProps extends ComponentProps<'div'> {
  /** The width divided by the height, a positive number such as `16 / 9`. */
  readonly ratio: number;
}

/**
 * A box that keeps the ratio of its width to its height, as wide as its
 * parent allows unless a class gives another width. It is positioned, so that
 * a child can fill it with `absolute inset-0`.
 *
 * @param props The box's props.
 * @returns The box.
 * @throws {Error} When `ratio` is not a positive, finite number.
 *
 * @example
 * <AspectRatio ratio={16 / 9} className='w-64 bg-muted'>
 *   <img src={cover} alt='' className='absolute inset-0 size-full object-cover' />
 * </AspectRatio>
 */
export function AspectRatio({ ratio, className, style, ...props }: AspectRatioProps): ReactNode {
  if (typeof ratio !== 'number' || !Number.isFinite(ratio) || ratio <= 0) {
    throw new Error(`'ratio' must be a positive, finite number, got ${formatValue(ratio)}`);
  }
  return (
    <div
      data-slot='aspect-ratio'
      style={{ ...style, '--ratio': ratio } as CSSProperties}
      className={cn('relative aspect-(--ratio)', className)}
      {...props}
    />
  );
}
