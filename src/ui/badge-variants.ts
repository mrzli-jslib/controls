import { formatValue } from '@mrzli-jslib/inspect';
import { cva } from 'class-variance-authority';

import { cn } from '../cn';

// Adapted from shadcn's badge (base-mira), fetched 2026-12-03: its looks, as a
// list, with a corner that follows the theme's radius, where shadcn's is
// rounded-full. A link's hover looks use shadcn's [a]: variant.

/**
 * The looks of a badge: filled with the primary color (`'default'`), filled
 * with the secondary color, in the destructive color, outlined, plain until
 * hovered (`'ghost'`), or a link.
 *
 * @example
 * BADGE_VARIANTS.map((variant) => <Badge key={variant} variant={variant}>{variant}</Badge>);
 */
export const BADGE_VARIANTS = [
  'default',
  'secondary',
  'destructive',
  'outline',
  'ghost',
  'link',
] as const;

/**
 * A look of a badge, one of `BADGE_VARIANTS`.
 *
 * @example
 * const variant: BadgeVariant = 'outline';
 */
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];

/**
 * What `badgeVariants` builds the classes from. Each is optional.
 *
 * @example
 * const options: BadgeVariantsOptions = { variant: 'outline' };
 */
export interface BadgeVariantsOptions {
  /** The look, `'default'` when left out. */
  readonly variant?: BadgeVariant;
  /** More classes, which win over the badge's own of the same kind. */
  readonly className?: string;
}

const variantsOf = cva(
  'group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border border-transparent px-2 py-0.5 text-[0.625rem] font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-2.5!',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary: 'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20',
        outline:
          'border-border bg-input/20 text-foreground dark:bg-input/30 [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost: 'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
      } satisfies Record<BadgeVariant, string>,
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

/**
 * The classes of a badge's look, for an element that should look like a badge
 * without being a `Badge`.
 *
 * @param options The look and more classes, each optional.
 * @returns The classes, the ones of `options.className` winning over the
 * badge's own of the same kind.
 * @throws {Error} When `options.variant` is not one of `BADGE_VARIANTS`.
 *
 * @example
 * <a href='/new' className={badgeVariants({ variant: 'outline' })}>New</a>
 */
export function badgeVariants(options: BadgeVariantsOptions = {}): string {
  const { variant, className } = options;
  if (variant !== undefined && !BADGE_VARIANTS.includes(variant)) {
    throw new Error(
      `'options.variant' must be one of ${BADGE_VARIANTS.join(', ')}, got ${formatValue(variant)}`,
    );
  }
  return cn(variantsOf({ variant }), className);
}
