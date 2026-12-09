import { Dialog as SheetPrimitive } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { Button } from './button';
import type { SheetSide } from './sheet-sides';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's sheet (base-mira), fetched 2026-12-04: compact, with
// less padding, as the dialog. Its sides are listed in sheet-sides.ts. The
// content's place and size classes are chosen from its side prop, so that a
// caller's width or height wins, where shadcn's classes match data-side, which
// wins over a caller's class. Its border has the theme's color.

// The place, size, border and slide of a sheet at each side of the page.
const SIDE_CLASSES = {
  top: 'inset-x-0 top-0 h-auto max-h-[calc(100%-2rem)] border-b data-ending-style:translate-y-[-2.5rem] data-starting-style:translate-y-[-2.5rem]',
  right:
    'inset-y-0 right-0 h-full w-3/4 border-l data-ending-style:translate-x-[2.5rem] data-starting-style:translate-x-[2.5rem] sm:max-w-sm',
  bottom:
    'inset-x-0 bottom-0 h-auto max-h-[calc(100%-2rem)] border-t data-ending-style:translate-y-[2.5rem] data-starting-style:translate-y-[2.5rem]',
  left: 'inset-y-0 left-0 h-full w-3/4 border-r data-ending-style:translate-x-[-2.5rem] data-starting-style:translate-x-[-2.5rem] sm:max-w-sm',
} as const satisfies Record<SheetSide, string>;

/**
 * A sheet, Base UI's dialog shown as a panel at a side of the page, which
 * holds content that adds to the page, such as settings or a form. It shows
 * its `SheetContent` while it is open. It is open while `open` says so, or,
 * without `open`, from a click on its `SheetTrigger` until it is closed.
 *
 * @param props The props of Base UI's dialog root, such as `open`,
 * `defaultOpen` and `onOpenChange`.
 * @returns The sheet.
 *
 * @example
 * <Sheet>
 *   <SheetTrigger render={<Button variant='outline' />}>Settings</SheetTrigger>
 *   <SheetContent>
 *     <SheetHeader>
 *       <SheetTitle>Settings</SheetTitle>
 *       <SheetDescription>They apply to every list.</SheetDescription>
 *     </SheetHeader>
 *     <SheetFooter>
 *       <SheetClose render={<Button variant='outline' />}>Done</SheetClose>
 *     </SheetFooter>
 *   </SheetContent>
 * </Sheet>
 */
export function Sheet(props: SheetPrimitive.Root.Props): ReactNode {
  return <SheetPrimitive.Root data-slot='sheet' {...props} />;
}

/**
 * The button that opens its `Sheet`. Its `render` prop renders it as another
 * element, such as a `Button`.
 *
 * @param props The props of Base UI's dialog trigger.
 * @returns The trigger.
 *
 * @example
 * <SheetTrigger render={<Button variant='outline' />}>Settings</SheetTrigger>
 */
export function SheetTrigger(props: SheetPrimitive.Trigger.Props): ReactNode {
  return <SheetPrimitive.Trigger data-slot='sheet-trigger' {...props} />;
}

/**
 * A button that closes its `Sheet`. Its `render` prop renders it as another
 * element, such as a `Button`.
 *
 * @param props The props of Base UI's dialog close.
 * @returns The button.
 *
 * @example
 * <SheetClose render={<Button variant='outline' />}>Done</SheetClose>
 */
export function SheetClose(props: SheetPrimitive.Close.Props): ReactNode {
  return <SheetPrimitive.Close data-slot='sheet-close' {...props} />;
}

/**
 * The props of `SheetContent`: Base UI's dialog popup's, the side of the page
 * it stands at, and whether it has a close button.
 *
 * @example
 * const props: SheetContentProps = { side: 'left', showCloseButton: false };
 */
export interface SheetContentProps extends StyledProps<SheetPrimitive.Popup.Props> {
  /** The side of the page, `'right'` when left out. */
  readonly side?: SheetSide;
  /** Whether a button with an X in the top right corner closes the sheet, `true` when left out. */
  readonly showCloseButton?: boolean;
}

/**
 * The panel of an open `Sheet`, at the side of the page that `side` says, over
 * a backdrop, sliding in from that side. At the left or the right it is as tall
 * as the page and three quarters as wide, at most 384 px on a screen at least
 * 640 px wide; at the top or the bottom it is as wide as the page and as tall
 * as its content, at most as tall as the page less 2 rem, which a `className`
 * with another maximum height, such as `max-h-[60vh]`, replaces. It has a
 * button that closes it, unless `showCloseButton` is `false`. Its content is
 * laid out in a column, such as a `SheetHeader`, a `SheetBody` and a
 * `SheetFooter`. What does not fit scrolls: only the `SheetBody`, which takes
 * the room that is left, or, without one, the whole content. A body inside
 * another element, such as a `<form>`, scrolls with the whole content; for a
 * form, `render={<form onSubmit={save} />}` renders the content itself as the
 * `<form>`, so the body stays one of its children.
 *
 * @param props The panel's props.
 * @returns The backdrop and the panel, in a portal.
 *
 * @example
 * <SheetContent side='left'>
 *   <SheetHeader>
 *     <SheetTitle>Lists</SheetTitle>
 *   </SheetHeader>
 * </SheetContent>
 */
export function SheetContent({
  className,
  children,
  side = 'right',
  showCloseButton = true,
  ...props
}: SheetContentProps): ReactNode {
  return (
    <SheetPrimitive.Portal data-slot='sheet-portal'>
      <SheetPrimitive.Backdrop
        data-slot='sheet-overlay'
        className='fixed inset-0 z-50 bg-black/80 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs'
      />
      <SheetPrimitive.Popup
        data-slot='sheet-content'
        data-side={side}
        className={cn(
          'fixed z-50 flex flex-col overflow-y-auto border-border bg-popover bg-clip-padding text-xs/relaxed text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0',
          SIDE_CLASSES[side],
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot='sheet-close'
            render={
              <Button variant='ghost' className='absolute top-1.5 right-1.5' size='icon-sm' />
            }
          >
            <X />
            <span className='sr-only'>Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  );
}

/**
 * The top of a sheet's content: its `SheetTitle` and its `SheetDescription`.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <SheetHeader>
 *   <SheetTitle>Settings</SheetTitle>
 * </SheetHeader>
 */
export function SheetHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div data-slot='sheet-header' className={cn('flex flex-col gap-1 p-3', className)} {...props} />
  );
}

/**
 * The middle of a sheet's content, between its `SheetHeader` and its
 * `SheetFooter`, as a child of the `SheetContent`. It takes the room that is
 * left in the sheet, at any side, and scrolls when its content is taller, so
 * the header, the footer and the close button stay in view. At the top or the
 * bottom, that room is what the sheet's maximum height leaves.
 *
 * @param props The `<div>`'s props.
 * @returns The body.
 *
 * @example
 * <SheetBody>
 *   <Label htmlFor='name'>Name</Label>
 *   <Input id='name' />
 * </SheetBody>
 */
export function SheetBody({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='sheet-body'
      className={cn('-my-1 min-h-0 flex-1 overflow-y-auto px-3 py-1', className)}
      {...props}
    />
  );
}

/**
 * The bottom of a sheet's content, at the end of the sheet: its buttons, in a
 * column.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <SheetFooter>
 *   <Button onClick={save}>Save</Button>
 * </SheetFooter>
 */
export function SheetFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='sheet-footer'
      className={cn('mt-auto flex flex-col gap-2 p-3', className)}
      {...props}
    />
  );
}

/**
 * The title of a sheet, which also names it for assistive technology.
 *
 * @param props The props of Base UI's dialog title.
 * @returns The title.
 *
 * @example
 * <SheetTitle>Settings</SheetTitle>
 */
export function SheetTitle({
  className,
  ...props
}: StyledProps<SheetPrimitive.Title.Props>): ReactNode {
  return (
    <SheetPrimitive.Title
      data-slot='sheet-title'
      className={cn('text-sm font-medium text-foreground', className)}
      {...props}
    />
  );
}

/**
 * The description of a sheet, under its title, which also describes it for
 * assistive technology.
 *
 * @param props The props of Base UI's dialog description.
 * @returns The description.
 *
 * @example
 * <SheetDescription>They apply to every list.</SheetDescription>
 */
export function SheetDescription({
  className,
  ...props
}: StyledProps<SheetPrimitive.Description.Props>): ReactNode {
  return (
    <SheetPrimitive.Description
      data-slot='sheet-description'
      className={cn('text-xs/relaxed text-muted-foreground', className)}
      {...props}
    />
  );
}
