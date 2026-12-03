import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's popover (base-mira), fetched 2026-12-03: compact, with
// less padding, and with the positioner's anchor, so that the popup can stand
// by another element than its trigger. The corners follow the theme's radius.

/**
 * A popover, Base UI's, which shows its `PopoverContent` beside its trigger
 * while it is open. It is open while `open` says so, or, without `open`, from
 * a click on its `PopoverTrigger` until a click outside or Esc.
 *
 * @param props The props of Base UI's popover root, such as `open`,
 * `defaultOpen` and `onOpenChange`.
 * @returns The popover.
 *
 * @example
 * <Popover>
 *   <PopoverTrigger render={<Button variant='outline' />}>Filters</PopoverTrigger>
 *   <PopoverContent>
 *     <PopoverHeader>
 *       <PopoverTitle>Filters</PopoverTitle>
 *       <PopoverDescription>Shown in the list.</PopoverDescription>
 *     </PopoverHeader>
 *   </PopoverContent>
 * </Popover>
 */
export function Popover(props: PopoverPrimitive.Root.Props): ReactNode {
  return <PopoverPrimitive.Root data-slot='popover' {...props} />;
}

/**
 * The button that opens and closes its `Popover`. Its `render` prop renders it
 * as another element, such as a `Button`.
 *
 * @param props The props of Base UI's popover trigger.
 * @returns The trigger.
 *
 * @example
 * <PopoverTrigger render={<Button variant='outline' />}>Filters</PopoverTrigger>
 */
export function PopoverTrigger(props: PopoverPrimitive.Trigger.Props): ReactNode {
  return <PopoverPrimitive.Trigger data-slot='popover-trigger' {...props} />;
}

/**
 * The props of `PopoverContent`: Base UI's popover popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: PopoverContentProps = { align: 'start', side: 'top' };
 */
export interface PopoverContentProps
  extends
    StyledProps<PopoverPrimitive.Popup.Props>,
    Pick<
      PopoverPrimitive.Positioner.Props,
      'align' | 'alignOffset' | 'side' | 'sideOffset' | 'anchor'
    > {}

/**
 * The box of an open `Popover`, beside its trigger, or beside `anchor` when
 * given, below it and centered unless `side` and `align` say otherwise, 4 px
 * away. Its content is laid out in a column.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <PopoverContent anchor={fieldRef} align='start' className='w-auto'>
 *   <Calendar mode='single' />
 * </PopoverContent>
 */
export function PopoverContent({
  className,
  align = 'center',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  anchor,
  ...props
}: PopoverContentProps): ReactNode {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        anchor={anchor}
        className='isolate z-50'
      >
        <PopoverPrimitive.Popup
          data-slot='popover-content'
          className={cn(
            'z-50 flex w-72 origin-(--transform-origin) flex-col gap-2 rounded-lg bg-popover p-2 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

/**
 * The top of a popover's content: its `PopoverTitle` and its
 * `PopoverDescription`.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <PopoverHeader>
 *   <PopoverTitle>Filters</PopoverTitle>
 * </PopoverHeader>
 */
export function PopoverHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='popover-header'
      className={cn('flex flex-col gap-1 text-xs', className)}
      {...props}
    />
  );
}

/**
 * The title of a popover, which also names it for assistive technology.
 *
 * @param props The props of Base UI's popover title.
 * @returns The title.
 *
 * @example
 * <PopoverTitle>Filters</PopoverTitle>
 */
export function PopoverTitle({
  className,
  ...props
}: StyledProps<PopoverPrimitive.Title.Props>): ReactNode {
  return (
    <PopoverPrimitive.Title
      data-slot='popover-title'
      className={cn('text-sm font-medium', className)}
      {...props}
    />
  );
}

/**
 * The description of a popover, under its title, which also describes it for
 * assistive technology.
 *
 * @param props The props of Base UI's popover description.
 * @returns The description.
 *
 * @example
 * <PopoverDescription>Shown in the list.</PopoverDescription>
 */
export function PopoverDescription({
  className,
  ...props
}: StyledProps<PopoverPrimitive.Description.Props>): ReactNode {
  return (
    <PopoverPrimitive.Description
      data-slot='popover-description'
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  );
}
