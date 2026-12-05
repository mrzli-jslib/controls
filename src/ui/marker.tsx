import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';

import { cn } from '../cn';
import { type MarkerVariant, markerVariants } from './marker-variants';

// Adapted from shadcn's marker (base-mira), fetched 2026-12-05. Its looks are
// in marker-variants.ts. Its content takes the marker's look from a context,
// so that a caller's class wins, where shadcn's classes match the marker's
// data-variant, which wins over a caller's class. The classes of a link in its
// content are in :where(), so that the link's own class wins.

// The look of the Marker around a part.
const MarkerVariantContext = createContext<MarkerVariant>('default');

/**
 * The props of `Marker`: a `<div>`'s, with Base UI's `render` prop, and its
 * look.
 *
 * @example
 * const props: MarkerProps = { variant: 'separator', children: 'Yesterday' };
 */
export interface MarkerProps extends useRender.ComponentProps<'div'> {
  /** The look, `'default'` when left out. */
  readonly variant?: MarkerVariant;
}

/**
 * A line of muted text in a conversation that is not a message, such as the
 * day, a change of topic or a note: its `MarkerIcon` and `MarkerContent` stand
 * in a row, between two lines with the `'separator'` look, or above one with
 * the `'border'` look. It is a `<div>`; its `render` prop renders it as another
 * element, such as a link or a `<button>`, which is underlined when it is a link.
 *
 * @param props The marker's props.
 * @returns The marker.
 * @throws {Error} When `variant` is not one of `MARKER_VARIANTS`.
 *
 * @example
 * <Marker variant='separator'>
 *   <MarkerContent>Yesterday</MarkerContent>
 * </Marker>
 */
export function Marker({
  className,
  variant = 'default',
  render,
  ...props
}: MarkerProps): ReactElement {
  const element = useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>({ className: markerVariants({ variant, className }) }, props),
    render,
    state: { slot: 'marker', variant },
  });
  return <MarkerVariantContext.Provider value={variant}>{element}</MarkerVariantContext.Provider>;
}

/**
 * The icon at the start of a `Marker`, 14 px wide, which assistive technology
 * skips.
 *
 * @param props The `<span>`'s props.
 * @returns The icon's box.
 *
 * @example
 * <MarkerIcon><Calendar /></MarkerIcon>
 */
export function MarkerIcon({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='marker-icon'
      aria-hidden='true'
      className={cn("size-3.5 shrink-0 [&_svg:not([class*='size-'])]:size-3.5", className)}
      {...props}
    />
  );
}

/**
 * The text of a `Marker`. It is centered between the lines of the
 * `'separator'` look, and a link in it is underlined.
 *
 * @param props The `<span>`'s props.
 * @returns The content.
 *
 * @example
 * <MarkerContent>Yesterday</MarkerContent>
 */
export function MarkerContent({ className, ...props }: ComponentProps<'span'>): ReactNode {
  const variant = useContext(MarkerVariantContext);
  return (
    <span
      data-slot='marker-content'
      className={cn(
        'min-w-0 wrap-break-word [:where(&>a)]:underline [:where(&>a)]:underline-offset-3 [:where(&>a:hover)]:text-foreground',
        variant === 'separator' && 'flex-none text-center',
        className,
      )}
      {...props}
    />
  );
}
