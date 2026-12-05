import { LoaderCircle } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's spinner (base-mira), fetched 2026-12-03. Its icon is
// Lucide's LoaderCircle, which the registry's placeholder names Loader2Icon.
// Its size falls back from --spinner-size, which a parent such as
// AttachmentMedia sets on it, so that a caller's size class still wins.

/**
 * A spinning circle that shows something is loading. It has the role
 * `status` and the name `Loading`, which `aria-label` replaces. It is 16 px
 * unless it has a size class, and takes the text color.
 *
 * @param props The props of Lucide's icon, an `<svg>`.
 * @returns The spinner.
 *
 * @example
 * <Button disabled>
 *   <Spinner data-icon='inline-start' />
 *   Saving
 * </Button>
 */
export function Spinner({ className, ...props }: ComponentProps<'svg'>): ReactNode {
  return (
    <LoaderCircle
      data-slot='spinner'
      // An <svg> cannot be an <output>, which the rule prefers to this role.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='status'
      aria-label='Loading'
      className={cn('size-[var(--spinner-size,--spacing(4))] animate-spin', className)}
      {...props}
    />
  );
}
