import {
  DirectionProvider as DirectionProviderPrimitive,
  type DirectionProviderProps,
} from '@base-ui/react/direction-provider';
import type { ReactNode } from 'react';

// Adapted from shadcn's direction (base-mira), fetched 2026-12-04, which
// re-exports Base UI's direction provider and its hook. The hook is in
// use-direction.ts.

/**
 * Sets the reading direction of the controls inside it, Base UI's direction
 * provider, so that their keys and placement follow it, such as the arrow key
 * that moves a slider's thumb toward its end, or the side where a submenu
 * opens. It renders no element and sets neither the `dir` attribute nor CSS's
 * `direction`, so the app sets those too, such as `dir='rtl'` on an element
 * around it.
 *
 * @param props The props of Base UI's direction provider: `direction`,
 * `'ltr'` (left to right) or `'rtl'` (right to left), `'ltr'` when left out.
 * @returns The provider.
 *
 * @example
 * <div dir='rtl'>
 *   <DirectionProvider direction='rtl'>
 *     <App />
 *   </DirectionProvider>
 * </div>
 */
export function DirectionProvider(props: DirectionProviderProps): ReactNode {
  return <DirectionProviderPrimitive {...props} />;
}
