import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { type ComponentProps, createContext, type ReactNode, useContext } from 'react';

import { cn } from '../cn';
import type { AlertDialogSize } from './alert-dialog-sizes';
import { Button, type ButtonProps } from './button';
import type { ButtonSize, ButtonVariant } from './button-variants';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's alert dialog (base-mira), fetched 2026-12-04: compact,
// with less padding, as the dialog. Its sizes are listed in
// alert-dialog-sizes.ts. The content's width classes are chosen from its size
// prop, and its header, footer, media and title take its size from a context,
// so that a caller's class wins over those of the size, where shadcn's match
// the content's data-size, which wins over a caller's class. The classes that
// lay out the header and the title beside a media still match whether the
// header has one, as shadcn's do, so they win over a caller's grid classes.
// The corners follow the theme's radius.

// The width classes of an alert dialog of each size.
const CONTENT_SIZE_CLASSES = {
  default: 'max-w-xs sm:max-w-sm',
  sm: 'max-w-64',
} as const satisfies Record<AlertDialogSize, string>;

// The classes of a header in an alert dialog of each size: aligned to the
// start, beside its media, on a wider screen, or centered. The media's column
// is as wide as the media, so that the title stands next to it.
const HEADER_SIZE_CLASSES = {
  default:
    'sm:place-items-start sm:text-left sm:has-data-[slot=alert-dialog-media]:grid-cols-[auto_1fr] sm:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]',
  sm: '',
} as const satisfies Record<AlertDialogSize, string>;

// The classes of a footer in an alert dialog of each size: its buttons in a
// row at its end on a wider screen, or side by side in two equal columns.
const FOOTER_SIZE_CLASSES = {
  default: '',
  sm: 'grid grid-cols-2',
} as const satisfies Record<AlertDialogSize, string>;

// The classes of a media in an alert dialog of each size: beside the title and
// the description on a wider screen, or above them.
const MEDIA_SIZE_CLASSES = {
  default: 'sm:row-span-2',
  sm: '',
} as const satisfies Record<AlertDialogSize, string>;

// The classes of a title in an alert dialog of each size: beside the media on
// a wider screen, or below it.
const TITLE_SIZE_CLASSES = {
  default: 'sm:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2',
  sm: '',
} as const satisfies Record<AlertDialogSize, string>;

// The size of the AlertDialogContent around a part.
const AlertDialogSizeContext = createContext<AlertDialogSize>('default');

/**
 * An alert dialog, Base UI's: a dialog that needs the user's answer before
 * they go on, such as to confirm an action. It shows its `AlertDialogContent`
 * over the page while it is open. It is open while `open` says so, or, without
 * `open`, from a click on its `AlertDialogTrigger` until it is closed.
 *
 * @param props The props of Base UI's alert dialog root, such as `open`,
 * `defaultOpen` and `onOpenChange`.
 * @returns The alert dialog.
 *
 * @example
 * <AlertDialog open={open} onOpenChange={setOpen}>
 *   <AlertDialogTrigger render={<Button variant='destructive' />}>Delete</AlertDialogTrigger>
 *   <AlertDialogContent>
 *     <AlertDialogHeader>
 *       <AlertDialogTitle>Delete the list?</AlertDialogTitle>
 *       <AlertDialogDescription>Its fruits stay in the other lists.</AlertDialogDescription>
 *     </AlertDialogHeader>
 *     <AlertDialogFooter>
 *       <AlertDialogCancel>Cancel</AlertDialogCancel>
 *       <AlertDialogAction variant='destructive' onClick={removeAndClose}>
 *         Delete
 *       </AlertDialogAction>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 * </AlertDialog>
 */
export function AlertDialog(props: AlertDialogPrimitive.Root.Props): ReactNode {
  return <AlertDialogPrimitive.Root data-slot='alert-dialog' {...props} />;
}

/**
 * The button that opens its `AlertDialog`. Its `render` prop renders it as
 * another element, such as a `Button`.
 *
 * @param props The props of Base UI's alert dialog trigger.
 * @returns The trigger.
 *
 * @example
 * <AlertDialogTrigger render={<Button variant='destructive' />}>Delete</AlertDialogTrigger>
 */
export function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props): ReactNode {
  return <AlertDialogPrimitive.Trigger data-slot='alert-dialog-trigger' {...props} />;
}

/**
 * The portal that moves an alert dialog's backdrop and popup to the end of the
 * document. `AlertDialogContent` brings its own.
 *
 * @param props The props of Base UI's alert dialog portal.
 * @returns The portal.
 *
 * @example
 * <AlertDialogPortal>
 *   <AlertDialogOverlay />
 * </AlertDialogPortal>
 */
export function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props): ReactNode {
  return <AlertDialogPrimitive.Portal data-slot='alert-dialog-portal' {...props} />;
}

/**
 * The backdrop that darkens and blurs the page behind an open alert dialog.
 * `AlertDialogContent` brings its own.
 *
 * @param props The props of Base UI's alert dialog backdrop.
 * @returns The backdrop.
 *
 * @example
 * <AlertDialogOverlay className='bg-black/50' />
 */
export function AlertDialogOverlay({
  className,
  ...props
}: StyledProps<AlertDialogPrimitive.Backdrop.Props>): ReactNode {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot='alert-dialog-overlay'
      className={cn(
        'fixed inset-0 isolate z-50 bg-black/80 duration-100 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 supports-backdrop-filter:backdrop-blur-xs',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `AlertDialogContent`: Base UI's alert dialog popup's, and its
 * size.
 *
 * @example
 * const props: AlertDialogContentProps = { size: 'sm' };
 */
export interface AlertDialogContentProps extends StyledProps<AlertDialogPrimitive.Popup.Props> {
  /** The size, `'default'` when left out. */
  readonly size?: AlertDialogSize;
}

/**
 * The box of an open `AlertDialog`, in the middle of the page over its
 * backdrop. Its content is laid out in a grid, such as an `AlertDialogHeader`,
 * an `AlertDialogBody` and an `AlertDialogFooter`, whose layouts follow its
 * `size`.
 *
 * It is at most as tall as the page less 1 rem above and below, and what does
 * not fit scrolls: the whole content, or, when an `AlertDialogBody` is one of
 * its children, only the body, while the header and the footer stay in view.
 * A body inside another element, such as a `<form>`, does not count, so the
 * whole content scrolls; Base UI's `render` prop renders the content itself as
 * the `<form>`, as `render={<form onSubmit={save} />}`. A `className`
 * with another maximum height, such as `max-h-[60vh]`, replaces the cap, as
 * `max-w-lg` replaces the width.
 *
 * @param props The popup's props.
 * @returns The backdrop and the popup, in a portal.
 *
 * @example
 * <AlertDialogContent size='sm'>
 *   <AlertDialogHeader>
 *     <AlertDialogTitle>Delete the list?</AlertDialogTitle>
 *   </AlertDialogHeader>
 * </AlertDialogContent>
 */
export function AlertDialogContent({
  className,
  size = 'default',
  children,
  ...props
}: AlertDialogContentProps): ReactNode {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot='alert-dialog-content'
        data-size={size}
        className={cn(
          'group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100%-2rem)] w-full -translate-x-1/2 -translate-y-1/2 gap-3 overflow-y-auto rounded-xl bg-popover p-3 text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none has-[>[data-slot=alert-dialog-body]]:flex has-[>[data-slot=alert-dialog-body]]:flex-col has-[>[data-slot=alert-dialog-body]]:overflow-hidden data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95',
          CONTENT_SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        <AlertDialogSizeContext.Provider value={size}>{children}</AlertDialogSizeContext.Provider>
      </AlertDialogPrimitive.Popup>
    </AlertDialogPortal>
  );
}

/**
 * The top of an alert dialog's content: its `AlertDialogTitle` and its
 * `AlertDialogDescription`, after an `AlertDialogMedia` when it has one. It is
 * centered, and in a `'default'` alert dialog on a screen at least 640 px wide
 * it is aligned to the start, beside the media.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <AlertDialogHeader>
 *   <AlertDialogTitle>Delete the list?</AlertDialogTitle>
 * </AlertDialogHeader>
 */
export function AlertDialogHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const size = useContext(AlertDialogSizeContext);
  return (
    <div
      data-slot='alert-dialog-header'
      className={cn(
        'grid grid-rows-[auto_1fr] place-items-center gap-1 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-3',
        HEADER_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * The bottom of an alert dialog's content: its buttons, at the end of a row,
 * or in a column on a narrow screen, and side by side in two equal columns in
 * an `'sm'` alert dialog.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <AlertDialogFooter>
 *   <AlertDialogCancel>Cancel</AlertDialogCancel>
 *   <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
 * </AlertDialogFooter>
 */
export function AlertDialogFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const size = useContext(AlertDialogSizeContext);
  return (
    <div
      data-slot='alert-dialog-footer'
      className={cn(
        'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
        FOOTER_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * The middle of an alert dialog's content, between its `AlertDialogHeader` and
 * its `AlertDialogFooter`, as a child of the `AlertDialogContent`. When the
 * content reaches its maximum height, the body takes the room that is left and
 * scrolls, so the header and the footer stay in view. An alert dialog without
 * a body, or with one inside another element, scrolls as a whole.
 *
 * @param props The `<div>`'s props.
 * @returns The body.
 *
 * @example
 * <AlertDialogBody>
 *   <ul>{affectedFruits}</ul>
 * </AlertDialogBody>
 */
export function AlertDialogBody({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='alert-dialog-body'
      className={cn('-m-1 min-h-0 flex-1 overflow-y-auto p-1', className)}
      {...props}
    />
  );
}

/**
 * A square with an icon at the start of an `AlertDialogHeader`, above the
 * title, or beside the title and the description in a `'default'` alert
 * dialog on a screen at least 640 px wide.
 *
 * @param props The `<div>`'s props.
 * @returns The media.
 *
 * @example
 * <AlertDialogMedia>
 *   <Trash2 />
 * </AlertDialogMedia>
 */
export function AlertDialogMedia({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const size = useContext(AlertDialogSizeContext);
  return (
    <div
      data-slot='alert-dialog-media'
      className={cn(
        "mb-2 inline-flex size-8 items-center justify-center rounded-md bg-muted *:[svg:not([class*='size-'])]:size-4",
        MEDIA_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * The title of an alert dialog, which also names it for assistive technology.
 *
 * @param props The props of Base UI's alert dialog title.
 * @returns The title.
 *
 * @example
 * <AlertDialogTitle>Delete the list?</AlertDialogTitle>
 */
export function AlertDialogTitle({
  className,
  ...props
}: StyledProps<AlertDialogPrimitive.Title.Props>): ReactNode {
  const size = useContext(AlertDialogSizeContext);
  return (
    <AlertDialogPrimitive.Title
      data-slot='alert-dialog-title'
      className={cn('text-sm font-medium', TITLE_SIZE_CLASSES[size], className)}
      {...props}
    />
  );
}

/**
 * The description of an alert dialog, under its title, which also describes it
 * for assistive technology.
 *
 * @param props The props of Base UI's alert dialog description.
 * @returns The description.
 *
 * @example
 * <AlertDialogDescription>Its fruits stay in the other lists.</AlertDialogDescription>
 */
export function AlertDialogDescription({
  className,
  ...props
}: StyledProps<AlertDialogPrimitive.Description.Props>): ReactNode {
  return (
    <AlertDialogPrimitive.Description
      data-slot='alert-dialog-description'
      className={cn(
        'text-xs/relaxed text-balance text-muted-foreground md:text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The button that does what an alert dialog asks to confirm, a `Button`. It
 * does not close the dialog, as shadcn's does not: a caller that keeps the
 * dialog's `open` sets it to `false` in the button's `onClick`.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <AlertDialogAction variant='destructive' onClick={remove}>Delete</AlertDialogAction>
 */
export function AlertDialogAction(props: ButtonProps): ReactNode {
  return <Button data-slot='alert-dialog-action' {...props} />;
}

/**
 * The props of `AlertDialogCancel`: Base UI's alert dialog close's, and the
 * look and size of its `Button`.
 *
 * @example
 * const props: AlertDialogCancelProps = { variant: 'ghost' };
 */
export interface AlertDialogCancelProps extends StyledProps<AlertDialogPrimitive.Close.Props> {
  /** The look of its button, `'outline'` when left out. */
  readonly variant?: ButtonVariant;
  /** The size of its button, `'default'` when left out. */
  readonly size?: ButtonSize;
}

/**
 * The button that closes its `AlertDialog` without the action, a `Button` in
 * the outline look unless `variant` says otherwise.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <AlertDialogCancel>Cancel</AlertDialogCancel>
 */
export function AlertDialogCancel({
  className,
  variant = 'outline',
  size = 'default',
  ...props
}: AlertDialogCancelProps): ReactNode {
  return (
    <AlertDialogPrimitive.Close
      data-slot='alert-dialog-cancel'
      render={<Button variant={variant} size={size} className={className} />}
      {...props}
    />
  );
}
