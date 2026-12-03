import {
  type ToastManager,
  Toast as ToastPrimitive,
  type UseToastManagerReturnValue,
} from '@base-ui/react/toast';

// Base UI's toast manager, from shadcn's toast (base-mira), fetched
// 2026-12-04, which re-exports these two functions beside its components. The
// library leaves out shadcn's toast, a manager that the module creates and
// that its Toaster uses unless given another: an app creates its own manager
// and passes it in, or uses the hook inside the Toaster.

/**
 * Creates a toast manager, Base UI's, for a `Toaster`'s `toastManager`, so
 * that code outside React's tree, such as a store, can show a toast with its
 * `add`, and change or close one with its `update` and `close`.
 *
 * @template TData The type of the custom `data` that a toast holds.
 * @returns The manager.
 *
 * @example
 * const toasts = createToastManager();
 * // <Toaster toastManager={toasts}>{app}</Toaster>
 * toasts.add({ title: 'Saved', type: 'success' });
 */
export function createToastManager<TData extends object = object>(): ToastManager<TData> {
  return ToastPrimitive.createToastManager<TData>();
}

/**
 * The toasts of the `Toaster` or `ToastProvider` around a component, and the
 * functions that show, change and close them, Base UI's `useToastManager`.
 *
 * @template TData The type of the custom `data` that a toast holds.
 * @returns The toasts, and the functions `add`, `update`, `close` and
 * `promise`.
 *
 * @example
 * const { add } = useToastManager();
 * add({ title: 'Saved', description: 'The list is on the disk.' });
 */
export function useToastManager<
  TData extends object = object,
>(): UseToastManagerReturnValue<TData> {
  return ToastPrimitive.useToastManager<TData>();
}
