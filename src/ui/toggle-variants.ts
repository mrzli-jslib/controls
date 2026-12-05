import { formatValue } from '@mrzli-jslib/inspect';
import { cva } from 'class-variance-authority';
import type { ClassValue } from 'clsx';

import { cn } from '../cn';
import {
  BUTTON_GROUP_ITEM_BORDER,
  BUTTON_GROUP_ITEM_RADIUS_MD,
  BUTTON_GROUP_ITEM_RADIUS_SM,
} from './button-group-item-classes';
import { isOneOf } from './is-one-of';

// Adapted from shadcn's toggle (base-mira), fetched 2026-12-03: its looks and
// sizes, as lists. A pressed toggle has the muted background through Base
// UI's documented data-pressed attribute, where shadcn's has aria-pressed and
// Radix's data-[state=on]. The small size's corner follows the theme's radius,
// and an invalid toggle has a ring like the button's.

/**
 * The looks of a toggle: plain (`'default'`) or outlined.
 *
 * @example
 * TOGGLE_VARIANTS.map((variant) => <Toggle key={variant} variant={variant}>{variant}</Toggle>);
 */
export const TOGGLE_VARIANTS = ['default', 'outline'] as const;

/**
 * A look of a toggle, one of `TOGGLE_VARIANTS`.
 *
 * @example
 * const variant: ToggleVariant = 'outline';
 */
export type ToggleVariant = (typeof TOGGLE_VARIANTS)[number];

/**
 * The sizes of a toggle, 24 px (`'sm'`), 28 px (`'default'`) or 32 px
 * (`'lg'`) tall.
 *
 * @example
 * TOGGLE_SIZES.map((size) => <Toggle key={size} size={size}>{size}</Toggle>);
 */
export const TOGGLE_SIZES = ['default', 'sm', 'lg'] as const;

/**
 * A size of a toggle, one of `TOGGLE_SIZES`.
 *
 * @example
 * const size: ToggleSize = 'sm';
 */
export type ToggleSize = (typeof TOGGLE_SIZES)[number];

/**
 * What `toggleVariants` builds the classes from. Each is optional.
 *
 * @example
 * const options: ToggleVariantsOptions = { variant: 'outline', size: 'sm' };
 */
export interface ToggleVariantsOptions {
  /** The look, `'default'` when left out. */
  readonly variant?: ToggleVariant;
  /** The size, `'default'` when left out. */
  readonly size?: ToggleSize;
  /** More classes, which win over the toggle's own of the same kind. */
  readonly className?: string;
}

const variantsOf = cva(
  [
    "group/toggle inline-flex items-center justify-center gap-1 text-xs font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 data-pressed:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    BUTTON_GROUP_ITEM_RADIUS_MD,
  ],
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: ['border border-input bg-transparent hover:bg-muted', BUTTON_GROUP_ITEM_BORDER],
      } satisfies Record<ToggleVariant, ClassValue>,
      size: {
        default:
          'h-7 min-w-7 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
        sm: [
          BUTTON_GROUP_ITEM_RADIUS_SM,
          "h-6 min-w-6 px-2 text-[0.625rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        ],
        lg: 'h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
      } satisfies Record<ToggleSize, ClassValue>,
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

/**
 * The classes of a toggle's look and size, for an element that should look
 * like a toggle without being a `Toggle`.
 *
 * @param options The look, the size and more classes, each optional.
 * @returns The classes, the ones of `options.className` winning over the
 * toggle's own of the same kind.
 * @throws {Error} When `options.variant` is not one of `TOGGLE_VARIANTS`, or
 * `options.size` not one of `TOGGLE_SIZES`.
 *
 * @example
 * <span className={toggleVariants({ variant: 'outline' })}>Bold</span>
 */
export function toggleVariants(options: ToggleVariantsOptions = {}): string {
  const { variant, size, className } = options;
  if (variant !== undefined && !isOneOf(variant, TOGGLE_VARIANTS)) {
    throw new Error(
      `'options.variant' must be one of ${TOGGLE_VARIANTS.join(', ')}, got ${formatValue(variant)}`,
    );
  }
  if (size !== undefined && !isOneOf(size, TOGGLE_SIZES)) {
    throw new Error(
      `'options.size' must be one of ${TOGGLE_SIZES.join(', ')}, got ${formatValue(size)}`,
    );
  }
  return cn(variantsOf({ variant, size }), className);
}
