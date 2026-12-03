import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's skeleton (base-mira), fetched 2026-12-03.

/**
 * A pulsing muted box that stands in for content that is loading. Its size
 * and shape come from its classes, such as `h-4 w-40`.
 *
 * @param props The `<div>`'s props.
 * @returns The skeleton.
 *
 * @example
 * <Skeleton className='h-4 w-40' />
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='skeleton'
      className={cn('animate-pulse rounded-md bg-muted', className)}
      {...props}
    />
  );
}
