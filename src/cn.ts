import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Joins class names into one `className`, as clsx does, and drops each
 * Tailwind class that a later one of the same kind overrides, so that a
 * caller's class wins over a component's own.
 *
 * @param inputs The class names: strings, and arrays and objects of them, as
 * clsx takes them. `false`, `undefined` and the keys of `false` entries are
 * left out.
 * @returns The class names, separated by spaces.
 *
 * @example
 * cn('px-2 text-sm', isWide && 'w-full', 'px-4'); // 'text-sm w-full px-4'
 */
export function cn(...inputs: readonly ClassValue[]): string {
  return twMerge(clsx(inputs));
}
