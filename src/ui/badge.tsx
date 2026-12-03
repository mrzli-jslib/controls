import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { ReactElement } from 'react';

import { type BadgeVariant, badgeVariants } from './badge-variants';

// Adapted from shadcn's badge (base-mira), fetched 2026-12-03. Its looks are in
// badge-variants.ts.

/**
 * The props of `Badge`: a `<span>`'s, with Base UI's `render` prop, and its
 * look.
 *
 * @example
 * const props: BadgeProps = { variant: 'outline', children: 'New' };
 */
export interface BadgeProps extends useRender.ComponentProps<'span'> {
  /** The look, `'default'` (filled with the primary color) when left out. */
  readonly variant?: BadgeVariant;
}

/**
 * A small label that tags something, such as a status or a count, in one of
 * the looks of `badgeVariants`. It is a `<span>`; its `render` prop renders it
 * as another element, such as a link.
 *
 * @param props The badge's props.
 * @returns The badge.
 * @throws {Error} When `variant` is not one of `BADGE_VARIANTS`.
 *
 * @example
 * <Badge variant='secondary'>Beta</Badge>
 * <Badge render={<a href='/changes' />}>What is new</Badge>
 */
export function Badge({
  className,
  variant = 'default',
  render,
  ...props
}: BadgeProps): ReactElement {
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>({ className: badgeVariants({ variant, className }) }, props),
    render,
    state: { slot: 'badge', variant },
  });
}
