import {
  type TextDirection,
  useDirection as useDirectionPrimitive,
} from '@base-ui/react/direction-provider';

// Base UI's direction hook, from shadcn's direction (base-mira), fetched
// 2026-12-04, which re-exports it beside the provider.

/**
 * The reading direction that the nearest `DirectionProvider` sets, Base UI's
 * `useDirection`, such as for a part that a portal renders outside the
 * element with the `dir` attribute.
 *
 * @returns `'ltr'` (left to right) or `'rtl'` (right to left), `'ltr'`
 * outside a `DirectionProvider`.
 *
 * @example
 * const direction = useDirection();
 * return <div dir={direction}>{children}</div>;
 */
export function useDirection(): TextDirection {
  return useDirectionPrimitive();
}
