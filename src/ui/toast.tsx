import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import { CircleCheck, Info, LoaderCircle, OctagonX, TriangleAlert, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import { Button } from './button';
import type { ButtonSize, ButtonVariant } from './button-variants';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's toast (base-mira), fetched 2026-12-04: compact, with
// less padding and a smaller gap between expanded toasts, a border in the
// theme's color, and the button's focus ring. Its classes rest on the CSS
// variables and data attributes that Base UI documents for its toast. The
// action and the close button take a look and a size for their Button, and
// give a caller's className to it, where shadcn's take a render prop and give
// the className to Base UI's part. The Toaster's list renders a toast's
// title, description and action only when the toast has them. Base UI's
// toast manager is in toast-manager.ts; the module-level manager of shadcn's
// is left out. The corners follow the theme's radius.

/**
 * The provider of toasts, Base UI's, which keeps the toasts that its
 * descendants show with `useToastManager`, or that the manager in its
 * `toastManager` shows. `Toaster` brings one, with the place where the toasts
 * show.
 *
 * @param props The props of Base UI's toast provider, such as `toastManager`,
 * `limit` and `timeout`.
 * @returns The provider.
 *
 * @example
 * <ToastProvider limit={5}>
 *   {app}
 *   <ToastPortal>
 *     <ToastViewport>{toasts}</ToastViewport>
 *   </ToastPortal>
 * </ToastProvider>
 */
export function ToastProvider(props: ToastPrimitive.Provider.Props): ReactNode {
  return <ToastPrimitive.Provider {...props} />;
}

/**
 * The portal that moves the toasts' viewport to the end of the document.
 *
 * @param props The props of Base UI's toast portal.
 * @returns The portal.
 *
 * @example
 * <ToastPortal>
 *   <ToastViewport>{toasts}</ToastViewport>
 * </ToastPortal>
 */
export function ToastPortal(props: ToastPrimitive.Portal.Props): ReactNode {
  return <ToastPrimitive.Portal data-slot='toast-portal' {...props} />;
}

/**
 * The place where the toasts show, at the bottom of the page, and at its
 * bottom right corner, 384 px wide, on a screen at least 640 px wide. The
 * toasts stack there and spread out while the pointer rests on them or one has
 * the focus.
 *
 * @param props The props of Base UI's toast viewport.
 * @returns The viewport.
 *
 * @example
 * <ToastViewport>{toasts}</ToastViewport>
 */
export function ToastViewport({
  className,
  ...props
}: StyledProps<ToastPrimitive.Viewport.Props>): ReactNode {
  return (
    <ToastPrimitive.Viewport
      data-slot='toast-viewport'
      className={cn(
        'pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A toast, Base UI's toast root, for one of the toasts of `useToastManager`:
 * a box at the front of the stack, with the toasts before it behind it, which
 * slides in from below, and out as it closes or a swipe down or to the right
 * dismisses it.
 *
 * @param props The props of Base UI's toast root, such as `toast`, the toast
 * it shows.
 * @returns The toast.
 *
 * @example
 * toasts.map((toast) => (
 *   <Toast key={toast.id} toast={toast}>
 *     <ToastContent>
 *       <ToastTitle />
 *     </ToastContent>
 *   </Toast>
 * ));
 */
export function Toast({ className, ...props }: StyledProps<ToastPrimitive.Root.Props>): ReactNode {
  return (
    <ToastPrimitive.Root
      data-slot='toast'
      className={cn(
        'group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-md border border-border bg-popover text-popover-foreground shadow-lg will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30',
        '[--gap:0.5rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]',
        'h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms]',
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        'data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]',
        'data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]',
        '[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]',
        'data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]',
        'data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]',
        'data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]',
        'data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]',
        'data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]',
        'data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The content of a toast, in a row, hidden while the toast is behind the front
 * one, until the toasts spread out.
 *
 * @param props The props of Base UI's toast content.
 * @returns The content.
 *
 * @example
 * <ToastContent>
 *   <ToastTitle />
 *   <ToastClose />
 * </ToastContent>
 */
export function ToastContent({
  className,
  ...props
}: StyledProps<ToastPrimitive.Content.Props>): ReactNode {
  return (
    <ToastPrimitive.Content
      data-slot='toast-content'
      className={cn(
        'flex h-full items-center gap-2 overflow-hidden p-3 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The title of a toast, which names it: the toast's `title`, unless it has
 * children.
 *
 * @param props The props of Base UI's toast title.
 * @returns The title.
 *
 * @example
 * <ToastTitle />
 */
export function ToastTitle({
  className,
  ...props
}: StyledProps<ToastPrimitive.Title.Props>): ReactNode {
  return (
    <ToastPrimitive.Title
      data-slot='toast-title'
      className={cn('text-sm font-medium', className)}
      {...props}
    />
  );
}

/**
 * The description of a toast, under its title, which describes it: the
 * toast's `description`, unless it has children.
 *
 * @param props The props of Base UI's toast description.
 * @returns The description.
 *
 * @example
 * <ToastDescription />
 */
export function ToastDescription({
  className,
  ...props
}: StyledProps<ToastPrimitive.Description.Props>): ReactNode {
  return (
    <ToastPrimitive.Description
      data-slot='toast-description'
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * The props of `ToastAction`: Base UI's toast action's, and the look and size
 * of its `Button`.
 *
 * @example
 * const props: ToastActionProps = { variant: 'default' };
 */
export interface ToastActionProps extends StyledProps<ToastPrimitive.Action.Props> {
  /** The look of its button, `'outline'` when left out. */
  readonly variant?: ButtonVariant;
  /** The size of its button, `'sm'` when left out. */
  readonly size?: ButtonSize;
}

/**
 * The button of a toast that does something about it, such as undo what it
 * reports, a small outlined `Button` unless `variant` and `size` say
 * otherwise. Its label and its `onClick` come from the toast's `actionProps`,
 * unless it has its own.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <ToastAction />
 */
export function ToastAction({
  className,
  variant = 'outline',
  size = 'sm',
  ...props
}: ToastActionProps): ReactNode {
  return (
    <ToastPrimitive.Action
      data-slot='toast-action'
      render={<Button variant={variant} size={size} className={cn('shrink-0', className)} />}
      {...props}
    />
  );
}

/**
 * The props of `ToastClose`: Base UI's toast close's, and the look and size of
 * its `Button`.
 *
 * @example
 * const props: ToastCloseProps = { variant: 'outline' };
 */
export interface ToastCloseProps extends StyledProps<ToastPrimitive.Close.Props> {
  /** The look of its button, `'ghost'` when left out. */
  readonly variant?: ButtonVariant;
  /** The size of its button, `'icon-sm'` when left out. */
  readonly size?: ButtonSize;
}

/**
 * The button that closes its toast, a small `Button` in the ghost look with
 * an X, named `Close toast`, unless its props and children say otherwise.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <ToastClose />
 */
export function ToastClose({
  className,
  children,
  variant = 'ghost',
  size = 'icon-sm',
  ...props
}: ToastCloseProps): ReactNode {
  return (
    <ToastPrimitive.Close
      data-slot='toast-close'
      aria-label='Close toast'
      render={
        <Button
          variant={variant}
          size={size}
          className={cn(
            "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
            className,
          )}
        />
      }
      {...props}
    >
      {children ?? <X aria-hidden='true' />}
    </ToastPrimitive.Close>
  );
}

// The icon of a toast of each type that has one: a check for 'success', an i
// for 'info', a triangle for 'warning', an octagon in the destructive color for
// 'error', and a spinning circle for 'loading'.
const TYPE_ICONS: ReadonlyMap<string, ReactNode> = new Map([
  ['success', <CircleCheck key='success' aria-hidden='true' />],
  ['info', <Info key='info' aria-hidden='true' />],
  ['warning', <TriangleAlert key='warning' aria-hidden='true' />],
  ['error', <OctagonX key='error' aria-hidden='true' className='text-destructive' />],
  ['loading', <LoaderCircle key='loading' aria-hidden='true' className='animate-spin' />],
]);

// The icon of a toast of a type, and nothing for a type without one.
function ToastIcon({ type }: { readonly type: string | undefined }): ReactNode {
  const icon = type === undefined ? undefined : TYPE_ICONS.get(type);
  return icon === undefined ? undefined : (
    <span
      data-slot='toast-icon'
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  );
}

// The toasts of the provider around it, each with its icon, its title and its
// description, its action when it has one, and a close button.
function ToastList(): ReactNode {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((toast) => (
    <Toast key={toast.id} toast={toast}>
      <ToastContent>
        <ToastIcon type={toast.type} />
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
          {toast.title !== undefined && <ToastTitle />}
          {toast.description !== undefined && <ToastDescription />}
        </div>
        {toast.actionProps !== undefined && <ToastAction />}
        <ToastClose />
      </ToastContent>
    </Toast>
  ));
}

/**
 * The toasts of an app: a `ToastProvider` around its children, and the
 * toasts that they show with `useToastManager`, or that the manager in its
 * `toastManager` shows, in a `ToastViewport` at the bottom of the page. Each
 * toast has an icon for its `type`, its `title` and `description`, a button
 * for its `actionProps` when it has them, and a close button. It closes after
 * its `timeout`, 5 s when left out.
 *
 * @param props The props of Base UI's toast provider, such as `toastManager`,
 * `limit` and `timeout`.
 * @returns The provider, with its children and the toasts.
 *
 * @example
 * const toasts = createToastManager();
 *
 * <Toaster toastManager={toasts}>{app}</Toaster>;
 *
 * toasts.add({ title: 'Saved', type: 'success' });
 */
export function Toaster({ children, ...props }: ToastPrimitive.Provider.Props): ReactNode {
  return (
    <ToastProvider {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}
