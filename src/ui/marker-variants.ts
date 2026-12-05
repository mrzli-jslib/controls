import { formatValue } from '@mrzli-jslib/inspect';
import { cva } from 'class-variance-authority';

import { cn } from '../cn';
import { isOneOf } from './is-one-of';

// Adapted from shadcn's marker (base-mira), fetched 2026-12-05: its looks, as a
// list, and the classes of its box, with a padding of 6 px below its line in
// the border look, where shadcn's is 8 px. It checks its arguments, as the
// button's and the badge's variants functions do, and puts a caller's classes
// through cn, where shadcn's passes them to its cva. A link's underline is in
// :where(), so that a caller's class wins.

/**
 * The looks of a marker: a line of muted text (`'default'`), the text between
 * two lines (`'separator'`), or the text above a line (`'border'`).
 *
 * @example
 * MARKER_VARIANTS.map((variant) => <Marker key={variant} variant={variant}>{variant}</Marker>);
 */
export const MARKER_VARIANTS = ['default', 'separator', 'border'] as const;

/**
 * A look of a marker, one of `MARKER_VARIANTS`.
 *
 * @example
 * const variant: MarkerVariant = 'separator';
 */
export type MarkerVariant = (typeof MARKER_VARIANTS)[number];

/**
 * What `markerVariants` builds the classes from. Each is optional.
 *
 * @example
 * const options: MarkerVariantsOptions = { variant: 'separator' };
 */
export interface MarkerVariantsOptions {
  /** The look, `'default'` when left out. */
  readonly variant?: MarkerVariant;
  /** More classes, which win over the marker's own of the same kind. */
  readonly className?: string;
}

const variantsOf = cva(
  "group/marker relative flex min-h-4 w-full items-center gap-2 text-left text-xs/relaxed text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5 [&:where(a:hover)]:text-foreground [:where(&:is(a))]:underline [:where(&:is(a))]:underline-offset-3",
  {
    variants: {
      variant: {
        default: '',
        separator:
          'before:mr-1 before:h-px before:min-w-0 before:flex-1 before:bg-border after:ml-1 after:h-px after:min-w-0 after:flex-1 after:bg-border',
        border: 'border-b border-border pb-1.5',
      } satisfies Record<MarkerVariant, string>,
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

/**
 * The classes of a marker's look, for an element that should look like a
 * marker without being a `Marker`.
 *
 * @param options The look and more classes, each optional.
 * @returns The classes, the ones of `options.className` winning over the
 * marker's own of the same kind.
 * @throws {Error} When `options.variant` is not one of `MARKER_VARIANTS`.
 *
 * @example
 * <p className={markerVariants({ variant: 'border' })}>Earlier</p>
 */
export function markerVariants(options: MarkerVariantsOptions = {}): string {
  const { variant, className } = options;
  if (variant !== undefined && !isOneOf(variant, MARKER_VARIANTS)) {
    throw new Error(
      `'options.variant' must be one of ${MARKER_VARIANTS.join(', ')}, got ${formatValue(variant)}`,
    );
  }
  return cn(variantsOf({ variant }), className);
}
