import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's tooltip (base-mira), fetched 2026-12-03: compact, with
// less padding. The corners follow the theme's radius, the arrow's rounded-xs
// in place of 2 px.

/**
 * Shares the delays of the tooltips inside it, so that once one has shown,
 * the next shows at once. A page puts one around its controls.
 *
 * @param props The props of Base UI's tooltip provider, such as `delay`, the
 * wait in milliseconds before a tooltip shows, which is 0 when left out.
 * @returns The provider.
 *
 * @example
 * <TooltipProvider delay={300}>
 *   <App />
 * </TooltipProvider>
 */
export function TooltipProvider({
  delay = 0,
  ...props
}: TooltipPrimitive.Provider.Props): ReactNode {
  return <TooltipPrimitive.Provider data-slot='tooltip-provider' delay={delay} {...props} />;
}

/**
 * A tooltip, Base UI's, which shows its `TooltipContent` beside its
 * `TooltipTrigger` while the pointer rests on the trigger or it has the focus.
 *
 * @param props The props of Base UI's tooltip root, such as `open` and
 * `onOpenChange`.
 * @returns The tooltip.
 *
 * @example
 * <Tooltip>
 *   <TooltipTrigger render={<Button variant='ghost' size='icon' />}>
 *     <Info />
 *   </TooltipTrigger>
 *   <TooltipContent>What the list shows</TooltipContent>
 * </Tooltip>
 */
export function Tooltip(props: TooltipPrimitive.Root.Props): ReactNode {
  return <TooltipPrimitive.Root data-slot='tooltip' {...props} />;
}

/**
 * The element that shows its `Tooltip`. Its `render` prop renders it as
 * another element, such as a `Button`.
 *
 * @param props The props of Base UI's tooltip trigger.
 * @returns The trigger.
 *
 * @example
 * <TooltipTrigger render={<Button variant='ghost' />}>Info</TooltipTrigger>
 */
export function TooltipTrigger(props: TooltipPrimitive.Trigger.Props): ReactNode {
  return <TooltipPrimitive.Trigger data-slot='tooltip-trigger' {...props} />;
}

/**
 * The props of `TooltipContent`: Base UI's tooltip popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: TooltipContentProps = { side: 'bottom' };
 */
export interface TooltipContentProps
  extends
    StyledProps<TooltipPrimitive.Popup.Props>,
    Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {}

/**
 * The box of a shown `Tooltip`, in the page's text color, with an arrow
 * toward its trigger, above it and centered unless `side` and `align` say
 * otherwise, 4 px away.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <TooltipContent side='bottom'>What the list shows</TooltipContent>
 */
export function TooltipContent({
  className,
  side = 'top',
  sideOffset = 4,
  align = 'center',
  alignOffset = 0,
  children,
  ...props
}: TooltipContentProps): ReactNode {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className='isolate z-50'
      >
        <TooltipPrimitive.Popup
          data-slot='tooltip-content'
          className={cn(
            'z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-2 py-1 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95',
            className,
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className='z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-xs bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5' />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}
