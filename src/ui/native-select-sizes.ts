/**
 * The sizes of a `NativeSelect`: as tall as a `'default'` or an `'sm'`
 * `Button`.
 *
 * @example
 * NATIVE_SELECT_SIZES.includes('sm'); // true
 */
export const NATIVE_SELECT_SIZES = ['default', 'sm'] as const;

/**
 * A size of a `NativeSelect`, one of `NATIVE_SELECT_SIZES`.
 *
 * @example
 * const size: NativeSelectSize = 'sm';
 */
export type NativeSelectSize = (typeof NATIVE_SELECT_SIZES)[number];
