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

// Adapted from shadcn's button (base-mira), fetched 2026-12-03: its looks and
// sizes, as lists, and a pressed toggle (aria-pressed) in the outline and ghost
// looks, shown as an open one (aria-expanded) is. The corners follow the
// theme's radius. A pressed button moves its content 1px down through its
// padding, not its box through translate-y-px as shadcn's does, so a press
// never changes the box's size or position, which made a scrolling box
// overflow. The vertical padding is --button-py (1px) at rest, and pressed it
// is that plus 1px above and that less 1px below. Below 1px the content moves
// only by --button-py, so the bottom padding never goes negative, which CSS
// would clamp to 0 and so grow the box.

/**
 * The looks of a button: filled with the primary color (`'default'`), outlined,
 * filled with the secondary color, plain until hovered (`'ghost'`), in the
 * destructive color, or a link.
 *
 * @example
 * BUTTON_VARIANTS.map((variant) => <Button key={variant} variant={variant}>{variant}</Button>);
 */
export const BUTTON_VARIANTS = [
  'default',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'link',
] as const;

/**
 * A look of a button, one of `BUTTON_VARIANTS`.
 *
 * @example
 * const variant: ButtonVariant = 'outline';
 */
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

/**
 * The sizes of a button: from extra small to large for one with a label
 * (`'xs'`, `'sm'`, `'default'`, `'lg'`), and the same as squares for one with
 * only an icon (`'icon-xs'`, `'icon-sm'`, `'icon'`, `'icon-lg'`). A
 * `'default'` button is as tall as an `Input`.
 *
 * @example
 * BUTTON_SIZES.map((size) => <Button key={size} size={size}>{size}</Button>);
 */
export const BUTTON_SIZES = [
  'default',
  'xs',
  'sm',
  'lg',
  'icon',
  'icon-xs',
  'icon-sm',
  'icon-lg',
] as const;

/**
 * A size of a button, one of `BUTTON_SIZES`.
 *
 * @example
 * const size: ButtonSize = 'icon-sm';
 */
export type ButtonSize = (typeof BUTTON_SIZES)[number];

/**
 * What `buttonVariants` builds the classes from. Each is optional.
 *
 * @example
 * const options: ButtonVariantsOptions = { variant: 'ghost', size: 'sm' };
 */
export interface ButtonVariantsOptions {
  /** The look, `'default'` when left out. */
  readonly variant?: ButtonVariant;
  /** The size, `'default'` when left out. */
  readonly size?: ButtonSize;
  /**
   * More classes, which win over the button's own of the same kind. The
   * vertical padding is set through `--button-py`, such as
   * `'h-auto [--button-py:8px]'`, so that it stays when the button is pressed;
   * see `buttonVariants`.
   */
  readonly className?: string;
}

const variantsOf = cva(
  [
    "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding py-(--button-py) text-xs/relaxed font-medium whitespace-nowrap transition-all outline-none select-none [--button-py:1px] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:not-aria-[haspopup]:pt-[calc(var(--button-py)+min(1px,var(--button-py)))] active:not-aria-[haspopup]:pb-[max(0px,var(--button-py)-1px)] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    BUTTON_GROUP_ITEM_RADIUS_MD,
    BUTTON_GROUP_ITEM_BORDER,
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80',
        outline:
          'border-border hover:bg-input/50 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground dark:bg-input/30',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground dark:hover:bg-muted/50',
        destructive:
          'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'text-primary underline-offset-4 hover:underline',
      } satisfies Record<ButtonVariant, string>,
      size: {
        default:
          "h-7 gap-1 px-2 text-xs/relaxed has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        xs: [
          BUTTON_GROUP_ITEM_RADIUS_SM,
          "h-5 gap-1 px-2 text-[0.625rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-2.5",
        ],
        sm: "h-6 gap-1 px-2 text-xs/relaxed has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        lg: "h-8 gap-1 px-2.5 text-xs/relaxed has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-4",
        icon: "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        'icon-xs': [BUTTON_GROUP_ITEM_RADIUS_SM, "size-5 [&_svg:not([class*='size-'])]:size-2.5"],
        'icon-sm': "size-6 [&_svg:not([class*='size-'])]:size-3",
        'icon-lg': "size-8 [&_svg:not([class*='size-'])]:size-4",
      } satisfies Record<ButtonSize, ClassValue>,
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

/**
 * The classes of a button's look and size, for an element that should look
 * like a button without being a `Button`, such as a link or a calendar's day.
 *
 * While pressed, the button moves its content 1px down and keeps its box. Its
 * vertical padding is the CSS variable `--button-py`, 1px unless a class sets
 * it, such as `[--button-py:8px]`, and pressed it is 1px more above and 1px
 * less below. A value below 1px moves the content only by that value, and 0
 * not at all. A `py-*` or `p-*` class replaces the padding at rest but not
 * while pressed, so a button with such a class and an automatic height
 * changes its height while pressed; set `--button-py` instead. On a button
 * with a fixed height, such a class is fine.
 *
 * @param options The look, the size and more classes, each optional.
 * @returns The classes, the ones of `options.className` winning over the
 * button's own of the same kind.
 * @throws {Error} When `options.variant` is not one of `BUTTON_VARIANTS`, or
 * `options.size` not one of `BUTTON_SIZES`.
 *
 * @example
 * <a href='/help' className={buttonVariants({ variant: 'outline', size: 'sm' })}>Help</a>
 * <a href='/help' className={buttonVariants({ className: 'h-auto [--button-py:8px]' })}>Help</a>
 */
export function buttonVariants(options: ButtonVariantsOptions = {}): string {
  const { variant, size, className } = options;
  if (variant !== undefined && !isOneOf(variant, BUTTON_VARIANTS)) {
    throw new Error(
      `'options.variant' must be one of ${BUTTON_VARIANTS.join(', ')}, got ${formatValue(variant)}`,
    );
  }
  if (size !== undefined && !isOneOf(size, BUTTON_SIZES)) {
    throw new Error(
      `'options.size' must be one of ${BUTTON_SIZES.join(', ')}, got ${formatValue(size)}`,
    );
  }
  return cn(variantsOf({ variant, size }), className);
}
