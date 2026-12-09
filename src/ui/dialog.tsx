import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { Button } from './button';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's dialog (base-mira), fetched 2026-12-03: compact, with
// less padding. The corners follow the theme's radius.

/**
 * A dialog, Base UI's, which shows its `DialogContent` over the page while it
 * is open. It is open while `open` says so, or, without `open`, from a click
 * on its `DialogTrigger` until it is closed.
 *
 * @param props The props of Base UI's dialog root, such as `open`,
 * `defaultOpen` and `onOpenChange`.
 * @returns The dialog.
 *
 * @example
 * <Dialog>
 *   <DialogTrigger render={<Button variant='outline' />}>Rename</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Rename the list</DialogTitle>
 *       <DialogDescription>The name shows in the menu.</DialogDescription>
 *     </DialogHeader>
 *     <Input defaultValue='Favorites' />
 *     <DialogFooter>
 *       <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
 *       <Button onClick={save}>Save</Button>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 */
export function Dialog(props: DialogPrimitive.Root.Props): ReactNode {
  return <DialogPrimitive.Root data-slot='dialog' {...props} />;
}

/**
 * The button that opens its `Dialog`. Its `render` prop renders it as another
 * element, such as a `Button`.
 *
 * @param props The props of Base UI's dialog trigger.
 * @returns The trigger.
 *
 * @example
 * <DialogTrigger render={<Button variant='outline' />}>Rename</DialogTrigger>
 */
export function DialogTrigger(props: DialogPrimitive.Trigger.Props): ReactNode {
  return <DialogPrimitive.Trigger data-slot='dialog-trigger' {...props} />;
}

/**
 * The portal that moves a dialog's backdrop and popup to the end of the
 * document. `DialogContent` brings its own.
 *
 * @param props The props of Base UI's dialog portal.
 * @returns The portal.
 *
 * @example
 * <DialogPortal>
 *   <DialogOverlay />
 * </DialogPortal>
 */
export function DialogPortal(props: DialogPrimitive.Portal.Props): ReactNode {
  return <DialogPrimitive.Portal data-slot='dialog-portal' {...props} />;
}

/**
 * A button that closes its `Dialog`. Its `render` prop renders it as another
 * element, such as a `Button`.
 *
 * @param props The props of Base UI's dialog close.
 * @returns The button.
 *
 * @example
 * <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
 */
export function DialogClose(props: DialogPrimitive.Close.Props): ReactNode {
  return <DialogPrimitive.Close data-slot='dialog-close' {...props} />;
}

/**
 * The backdrop that darkens and blurs the page behind an open dialog.
 * `DialogContent` brings its own.
 *
 * @param props The props of Base UI's dialog backdrop.
 * @returns The backdrop.
 *
 * @example
 * <DialogOverlay className='bg-black/50' />
 */
export function DialogOverlay({
  className,
  ...props
}: StyledProps<DialogPrimitive.Backdrop.Props>): ReactNode {
  return (
    <DialogPrimitive.Backdrop
      data-slot='dialog-overlay'
      className={cn(
        'fixed inset-0 isolate z-50 bg-black/80 duration-100 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 supports-backdrop-filter:backdrop-blur-xs',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `DialogContent`: Base UI's dialog popup's, and whether it has a
 * close button.
 *
 * @example
 * const props: DialogContentProps = { showCloseButton: false };
 */
export interface DialogContentProps extends StyledProps<DialogPrimitive.Popup.Props> {
  /** Whether a button with an X in the top right corner closes the dialog, `true` when left out. */
  readonly showCloseButton?: boolean;
}

/**
 * The box of an open `Dialog`, in the middle of the page over its backdrop, with
 * a button that closes it, unless `showCloseButton` is `false`. Its content is
 * laid out in a column, such as a `DialogHeader`, a `DialogBody` and a
 * `DialogFooter`.
 *
 * It is at most as tall as the page less 1 rem above and below, and what does
 * not fit scrolls: the whole content, or, when a `DialogBody` is one of its
 * children, only the body, while the header, the footer and the close button
 * stay in view. A body inside another element, such as a `<form>` around the
 * header, the body and the footer, does not count, so the whole content
 * scrolls. For a form, Base UI's `render` prop renders the content itself as
 * the `<form>`, so the body stays one of its children. A `className` with
 * another maximum height, such as `max-h-[60vh]`, replaces the cap, as
 * `max-w-lg` replaces the width.
 *
 * @param props The popup's props.
 * @returns The backdrop and the popup, in a portal.
 *
 * @example
 * <DialogContent showCloseButton={false}>
 *   <DialogTitle>Saved</DialogTitle>
 * </DialogContent>
 *
 * @example
 * <DialogContent className='max-h-[60vh]'>
 *   <DialogHeader>
 *     <DialogTitle>Terms</DialogTitle>
 *   </DialogHeader>
 *   <DialogBody>{terms}</DialogBody>
 * </DialogContent>
 *
 * @example
 * <DialogContent render={<form onSubmit={save} />}>
 *   <DialogHeader>
 *     <DialogTitle>Rename the list</DialogTitle>
 *   </DialogHeader>
 *   <DialogBody>
 *     <Input name='name' defaultValue='Favorites' />
 *   </DialogBody>
 *   <DialogFooter>
 *     <Button type='submit'>Save</Button>
 *   </DialogFooter>
 * </DialogContent>
 */
export function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogContentProps): ReactNode {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot='dialog-content'
        className={cn(
          'fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100%-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-3 overflow-y-auto rounded-xl bg-popover p-3 text-xs/relaxed text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none has-[>[data-slot=dialog-body]]:flex has-[>[data-slot=dialog-body]]:flex-col has-[>[data-slot=dialog-body]]:overflow-hidden data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 sm:max-w-sm',
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot='dialog-close'
            render={
              <Button variant='ghost' className='absolute top-1.5 right-1.5' size='icon-sm' />
            }
          >
            <X />
            <span className='sr-only'>Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

/**
 * The top of a dialog's content: its `DialogTitle` and its `DialogDescription`.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <DialogHeader>
 *   <DialogTitle>Rename the list</DialogTitle>
 * </DialogHeader>
 */
export function DialogHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div data-slot='dialog-header' className={cn('flex flex-col gap-1', className)} {...props} />
  );
}

/**
 * The middle of a dialog's content, between its `DialogHeader` and its
 * `DialogFooter`, as a child of the `DialogContent`. When the content reaches
 * its maximum height, the body takes the room that is left and scrolls, so
 * the header, the footer and the close button stay in view. A dialog without
 * a body, or with one inside another element, scrolls as a whole.
 *
 * @param props The `<div>`'s props.
 * @returns The body.
 *
 * @example
 * <DialogBody>
 *   <p>{terms}</p>
 * </DialogBody>
 */
export function DialogBody({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='dialog-body'
      className={cn('-m-1 min-h-0 flex-1 overflow-y-auto p-1', className)}
      {...props}
    />
  );
}

/**
 * The props of `DialogFooter`: the `<div>`'s, and whether it has a close
 * button.
 *
 * @example
 * const props: DialogFooterProps = { showCloseButton: true };
 */
export interface DialogFooterProps extends ComponentProps<'div'> {
  /** Whether a Close button follows the footer's buttons, `false` when left out. */
  readonly showCloseButton?: boolean;
}

/**
 * The bottom of a dialog's content: its buttons, at the end of a row, or in a
 * column on a narrow screen, with a Close button after them when
 * `showCloseButton` is `true`.
 *
 * @param props The footer's props.
 * @returns The footer.
 *
 * @example
 * <DialogFooter showCloseButton>
 *   <Button onClick={save}>Save</Button>
 * </DialogFooter>
 */
export function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: DialogFooterProps): ReactNode {
  return (
    <div
      data-slot='dialog-footer'
      className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant='outline' />}>Close</DialogPrimitive.Close>
      )}
    </div>
  );
}

/**
 * The title of a dialog, which also names it for assistive technology.
 *
 * @param props The props of Base UI's dialog title.
 * @returns The title.
 *
 * @example
 * <DialogTitle>Rename the list</DialogTitle>
 */
export function DialogTitle({
  className,
  ...props
}: StyledProps<DialogPrimitive.Title.Props>): ReactNode {
  return (
    <DialogPrimitive.Title
      data-slot='dialog-title'
      className={cn('text-sm font-medium', className)}
      {...props}
    />
  );
}

/**
 * The description of a dialog, under its title, which also describes it for
 * assistive technology.
 *
 * @param props The props of Base UI's dialog description.
 * @returns The description.
 *
 * @example
 * <DialogDescription>The name shows in the menu.</DialogDescription>
 */
export function DialogDescription({
  className,
  ...props
}: StyledProps<DialogPrimitive.Description.Props>): ReactNode {
  return (
    <DialogPrimitive.Description
      data-slot='dialog-description'
      className={cn(
        'text-xs/relaxed text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground',
        className,
      )}
      {...props}
    />
  );
}
