import type { Ref, RefCallback } from 'react';

// Merges refs into one, for a part that needs the element itself and also
// passes it on to its caller's ref (combobox.tsx).

/**
 * A callback ref that gives the element to each of `refs`: it calls a
 * callback ref with it, and sets a ref object's `current` to it. It calls a
 * callback ref with `null` when the element leaves, as React does for a
 * callback ref without a cleanup function, and ignores the cleanup function
 * that a callback ref returns.
 *
 * @template TElement The type of the element.
 * @param refs The refs, any of them `null` or `undefined`, which it skips.
 * @returns The callback ref.
 */
export function mergeRefs<TElement>(
  refs: readonly (Ref<TElement> | undefined)[],
): RefCallback<TElement> {
  return (element) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(element);
      } else if (ref !== null && ref !== undefined) {
        // A ref object is React's mutable box, set as React sets it.
        ref.current = element;
      }
    }
  };
}
