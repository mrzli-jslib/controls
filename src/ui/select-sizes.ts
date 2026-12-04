/**
 * The sizes of a `SelectTrigger`: as tall as a `'default'` or an `'sm'`
 * `Button`.
 *
 * @example
 * SELECT_SIZES.includes('sm'); // true
 */
export const SELECT_SIZES = ['default', 'sm'] as const;

/**
 * A size of a select's trigger, one of `SELECT_SIZES`.
 *
 * @example
 * const size: SelectSize = 'sm';
 */
export type SelectSize = (typeof SELECT_SIZES)[number];
