/**
 * Whether a value is one of a list, for the checks of the props and options
 * that must be one of a list, such as the looks and sizes that a variants
 * function takes.
 *
 * @param value The value to look for.
 * @param values The list.
 * @returns `true` when `values` has `value`.
 *
 * @example
 * isOneOf('sm', ['default', 'sm']); // true
 */
export function isOneOf(value: string, values: readonly string[]): boolean {
  return values.includes(value);
}
