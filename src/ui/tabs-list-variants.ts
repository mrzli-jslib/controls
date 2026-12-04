import { formatValue } from '@mrzli-jslib/inspect';
import { cva } from 'class-variance-authority';

import { cn } from '../cn';
import { isOneOf } from './is-one-of';

// Adapted from shadcn's tabs (base-mira), fetched 2026-12-04: the list's looks
// and orientations, as lists. The list's height and direction follow its
// orientation prop through the tabs' context, where shadcn's classes match
// the tabs' data-horizontal and data-vertical. The list is 28 px tall, where
// shadcn's is 32 px, with a padding of 2 px, where shadcn's is 3 px, and its
// corner follows the theme's radius.

/**
 * The looks of a tabs list: a muted box that the active tab stands out of
 * (`'default'`), or tabs on the page's background with a line below the
 * active one (`'line'`).
 *
 * @example
 * TABS_LIST_VARIANTS.map((variant) => <TabsList key={variant} variant={variant} />);
 */
export const TABS_LIST_VARIANTS = ['default', 'line'] as const;

/**
 * A look of a tabs list, one of `TABS_LIST_VARIANTS`.
 *
 * @example
 * const variant: TabsListVariant = 'line';
 */
export type TabsListVariant = (typeof TABS_LIST_VARIANTS)[number];

/**
 * The directions of tabs: the tabs side by side above their panel
 * (`'horizontal'`), or one above another beside it (`'vertical'`).
 *
 * @example
 * TABS_ORIENTATIONS.map((orientation) => <Tabs key={orientation} orientation={orientation} />);
 */
export const TABS_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/**
 * A direction of tabs, one of `TABS_ORIENTATIONS`.
 *
 * @example
 * const orientation: TabsOrientation = 'vertical';
 */
export type TabsOrientation = (typeof TABS_ORIENTATIONS)[number];

/**
 * What `tabsListVariants` builds the classes from. Each is optional.
 *
 * @example
 * const options: TabsListVariantsOptions = { variant: 'line', orientation: 'vertical' };
 */
export interface TabsListVariantsOptions {
  /** The look, `'default'` when left out. */
  readonly variant?: TabsListVariant;
  /** The direction, `'horizontal'` when left out. */
  readonly orientation?: TabsOrientation;
  /** More classes, which win over the list's own of the same kind. */
  readonly className?: string;
}

const variantsOf = cva(
  'group/tabs-list inline-flex w-fit items-center justify-center rounded-md p-0.5 text-muted-foreground',
  {
    variants: {
      variant: {
        default: 'bg-muted',
        line: 'gap-1 rounded-none bg-transparent',
      } satisfies Record<TabsListVariant, string>,
      orientation: {
        horizontal: 'h-7',
        vertical: 'h-fit flex-col',
      } satisfies Record<TabsOrientation, string>,
    },
    defaultVariants: {
      variant: 'default',
      orientation: 'horizontal',
    },
  },
);

/**
 * The classes of a tabs list's look and direction, for an element that should
 * look like a list without being a `TabsList`.
 *
 * @param options The look, the direction and more classes, each optional.
 * @returns The classes, the ones of `options.className` winning over the
 * list's own of the same kind.
 * @throws {Error} When `options.variant` is not one of `TABS_LIST_VARIANTS`, or
 * `options.orientation` not one of `TABS_ORIENTATIONS`.
 *
 * @example
 * <div className={tabsListVariants({ variant: 'line' })}>Filters</div>
 */
export function tabsListVariants(options: TabsListVariantsOptions = {}): string {
  const { variant, orientation, className } = options;
  if (variant !== undefined && !isOneOf(variant, TABS_LIST_VARIANTS)) {
    throw new Error(
      `'options.variant' must be one of ${TABS_LIST_VARIANTS.join(', ')}, got ${formatValue(variant)}`,
    );
  }
  if (orientation !== undefined && !isOneOf(orientation, TABS_ORIENTATIONS)) {
    throw new Error(
      `'options.orientation' must be one of ${TABS_ORIENTATIONS.join(', ')}, got ${formatValue(orientation)}`,
    );
  }
  return cn(variantsOf({ variant, orientation }), className);
}
