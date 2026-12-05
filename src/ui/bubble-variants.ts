/**
 * The looks of a `Bubble`: filled with the primary color (`'default'`), the
 * secondary color, the muted color, a tint of the primary color, outlined, no
 * box at all (`'ghost'`), or in the destructive color.
 *
 * @example
 * BUBBLE_VARIANTS.map((variant) => <Bubble key={variant} variant={variant} />);
 */
export const BUBBLE_VARIANTS = [
  'default',
  'secondary',
  'muted',
  'tinted',
  'outline',
  'ghost',
  'destructive',
] as const;

/**
 * A look of a bubble, one of `BUBBLE_VARIANTS`.
 *
 * @example
 * const variant: BubbleVariant = 'muted';
 */
export type BubbleVariant = (typeof BUBBLE_VARIANTS)[number];
