import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { type ComponentProps, createContext, type ReactNode, useContext, useMemo } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's drawer (base-mira), fetched 2026-12-04: compact, with
// less padding in its header and footer, and a swipe handle whose corners
// follow the theme's radius, where shadcn's is rounded-full. Its title takes
// no cn-font-heading. Its classes rest on the CSS variables and data
// attributes that Base UI documents for its drawer, as Base UI's own examples
// use them, such as --drawer-swipe-progress on the popup for a stack of
// drawers. Its size goes through CSS variables, so that a caller's width,
// height or max-height class replaces it. Its header centers its text in a
// drawer at the bottom or the top through the drawer's context, so that a
// caller's alignment wins, where shadcn's class matches the popup's
// data-swipe-axis, which wins over a caller's class and over shadcn's own
// md:text-left, which is left out.

// What the parts of a Drawer take from it.
interface DrawerContextValue {
  readonly hasSnapPoints: boolean;
  readonly modal: DrawerPrimitive.Root.Props['modal'];
  readonly showSwipeHandle: boolean;
  readonly swipeDirection: NonNullable<DrawerPrimitive.Root.Props['swipeDirection']>;
}

const DrawerContext = createContext<DrawerContextValue | undefined>(undefined);

// What the Drawer around a part says, which DrawerContent needs.
function useDrawer(): DrawerContextValue {
  const context = useContext(DrawerContext);
  if (context === undefined) {
    throw new Error('DrawerContent must be placed within a Drawer');
  }
  return context;
}

// The axis along which a drawer slides: vertical for one at the bottom or the
// top, horizontal for one at the left or the right.
function axisOf(swipeDirection: DrawerContextValue['swipeDirection']): 'x' | 'y' {
  return swipeDirection === 'down' || swipeDirection === 'up' ? 'y' : 'x';
}

/**
 * The props of `Drawer`: Base UI's drawer root's, and whether it shows a swipe
 * handle.
 *
 * @example
 * const props: DrawerProps = { swipeDirection: 'right', showSwipeHandle: true };
 */
export interface DrawerProps extends DrawerPrimitive.Root.Props {
  /** Whether the drawer shows a handle at the edge that a swipe pulls, `false` when left out. */
  readonly showSwipeHandle?: boolean;
}

/**
 * A drawer, Base UI's: a panel that slides in from an edge of the page, which a
 * swipe toward that edge closes. It slides up from the bottom, unless
 * `swipeDirection` names another edge, and can stop at the heights of
 * `snapPoints`. It shows its `DrawerContent` while it is open. It is open while
 * `open` says so, or, without `open`, from a click on its `DrawerTrigger` until
 * it is closed.
 *
 * @param props The drawer's props, such as `open`, `defaultOpen`,
 * `onOpenChange`, `swipeDirection` and `snapPoints`.
 * @returns The drawer.
 *
 * @example
 * <Drawer>
 *   <DrawerTrigger render={<Button variant='outline' />}>Filters</DrawerTrigger>
 *   <DrawerContent>
 *     <DrawerHeader>
 *       <DrawerTitle>Filters</DrawerTitle>
 *       <DrawerDescription>Shown in the list.</DrawerDescription>
 *     </DrawerHeader>
 *     <DrawerFooter>
 *       <DrawerClose render={<Button variant='outline' />}>Done</DrawerClose>
 *     </DrawerFooter>
 *   </DrawerContent>
 * </Drawer>
 */
export function Drawer({
  modal = true,
  showSwipeHandle = false,
  snapPoints,
  swipeDirection = 'down',
  ...props
}: DrawerProps): ReactNode {
  const hasSnapPoints = snapPoints !== undefined && snapPoints.length > 0;
  const context = useMemo(
    () => ({ hasSnapPoints, modal, showSwipeHandle, swipeDirection }),
    [hasSnapPoints, modal, showSwipeHandle, swipeDirection],
  );
  return (
    <DrawerContext.Provider value={context}>
      <DrawerPrimitive.Root
        data-slot='drawer'
        modal={modal}
        snapPoints={snapPoints}
        swipeDirection={swipeDirection}
        {...props}
      />
    </DrawerContext.Provider>
  );
}

/**
 * The button that opens its `Drawer`. Its `render` prop renders it as another
 * element, such as a `Button`.
 *
 * @param props The props of Base UI's drawer trigger.
 * @returns The trigger.
 *
 * @example
 * <DrawerTrigger render={<Button variant='outline' />}>Filters</DrawerTrigger>
 */
export function DrawerTrigger(props: DrawerPrimitive.Trigger.Props): ReactNode {
  return <DrawerPrimitive.Trigger data-slot='drawer-trigger' {...props} />;
}

/**
 * The portal that moves a drawer's backdrop and popup to the end of the
 * document. `DrawerContent` brings its own.
 *
 * @param props The props of Base UI's drawer portal.
 * @returns The portal.
 *
 * @example
 * <DrawerPortal>
 *   <DrawerOverlay />
 * </DrawerPortal>
 */
export function DrawerPortal(props: DrawerPrimitive.Portal.Props): ReactNode {
  return <DrawerPrimitive.Portal data-slot='drawer-portal' {...props} />;
}

/**
 * A button that closes its `Drawer`. Its `render` prop renders it as another
 * element, such as a `Button`.
 *
 * @param props The props of Base UI's drawer close.
 * @returns The button.
 *
 * @example
 * <DrawerClose render={<Button variant='outline' />}>Done</DrawerClose>
 */
export function DrawerClose(props: DrawerPrimitive.Close.Props): ReactNode {
  return <DrawerPrimitive.Close data-slot='drawer-close' {...props} />;
}

/**
 * The backdrop that darkens and blurs the page behind an open drawer, and
 * fades as a swipe closes it. `DrawerContent` brings its own for a modal
 * drawer.
 *
 * @param props The props of Base UI's drawer backdrop.
 * @returns The backdrop.
 *
 * @example
 * <DrawerOverlay className='bg-black/50' />
 */
export function DrawerOverlay({
  className,
  ...props
}: StyledProps<DrawerPrimitive.Backdrop.Props>): ReactNode {
  return (
    <DrawerPrimitive.Backdrop
      data-slot='drawer-overlay'
      className={cn(
        'fixed inset-0 z-50 min-h-dvh bg-black/80 opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress)))] transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] select-none data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-snap-points:[--drawer-overlay-min-opacity:0.5] data-starting-style:opacity-0 data-swiping:duration-0 supports-backdrop-filter:backdrop-blur-xs supports-[-webkit-touch-callout:none]:absolute',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A bar at the edge of a drawer's popup that a swipe pulls, which `Drawer`'s
 * `showSwipeHandle` adds. It is only a look, hidden from assistive
 * technology.
 *
 * @param props The `<div>`'s props.
 * @returns The handle.
 *
 * @example
 * <DrawerSwipeHandle />
 */
export function DrawerSwipeHandle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='drawer-swipe-handle'
      aria-hidden='true'
      className={cn(
        'relative z-10 flex shrink-0 cursor-grab transition-opacity duration-200 group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center group-data-[swipe-direction=down]/drawer-popup:items-end group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start group-data-[swipe-direction=right]/drawer-popup:justify-end group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start after:block after:shrink-0 after:rounded-md after:bg-muted group-data-[swipe-axis=x]/drawer-popup:after:h-12 group-data-[swipe-axis=x]/drawer-popup:after:w-1 group-data-[swipe-axis=y]/drawer-popup:after:h-1 group-data-[swipe-axis=y]/drawer-popup:after:w-12 active:cursor-grabbing',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The panel of an open `Drawer`, at the edge that its `swipeDirection` names,
 * over a backdrop when the drawer is modal. At the bottom or the top it is as
 * wide as the page, less a margin of 8 px, and as tall as its content, at most
 * the page's height less 96 px, or the height of its snap point; at the left
 * or the right it is as tall as the page and three quarters as wide, at most
 * 384 px on a screen at least 640 px wide. A drawer opened from it stacks in
 * front of it. Its content is laid out in a column, such as a `DrawerHeader`,
 * the body and a `DrawerFooter`.
 *
 * @param props The props of Base UI's drawer popup.
 * @returns The backdrop and the popup, in a portal.
 * @throws {Error} When it is not inside a `Drawer`.
 *
 * @example
 * <DrawerContent>
 *   <DrawerHeader>
 *     <DrawerTitle>Filters</DrawerTitle>
 *   </DrawerHeader>
 * </DrawerContent>
 */
export function DrawerContent({
  className,
  children,
  ...props
}: StyledProps<DrawerPrimitive.Popup.Props>): ReactNode {
  const { hasSnapPoints, modal, showSwipeHandle, swipeDirection } = useDrawer();
  const swipeAxis = axisOf(swipeDirection);
  return (
    <DrawerPortal>
      {modal === true && <DrawerOverlay data-snap-points={hasSnapPoints ? '' : undefined} />}
      <DrawerPrimitive.Viewport
        data-slot='drawer-viewport'
        data-modal={modal}
        className='pointer-events-none fixed inset-0 z-50 select-none data-[modal=true]:pointer-events-auto'
      >
        <DrawerPrimitive.Popup
          data-slot='drawer-popup'
          data-swipe-axis={swipeAxis}
          data-snap-points={hasSnapPoints ? '' : undefined}
          className={cn(
            // Base.
            'group/drawer-popup pointer-events-auto fixed z-50 m-(--drawer-inset,0px) flex h-(--drawer-content-height) max-h-(--drawer-content-max-height,none) min-h-0 w-(--drawer-content-width,auto) transform-[translate3d(var(--translate-x,0px),var(--translate-y,0px),0)_scale(var(--stack-scale))] flex-col rounded-xl border border-popover bg-popover text-xs/relaxed text-popover-foreground transition-[transform,height,opacity,filter] duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform outline-none select-none [--drawer-bleed-background:transparent] [--drawer-inset:--spacing(2)] [interpolate-size:allow-keywords] dark:border-border',
            // Nested.
            'data-nested-drawer-open:overflow-hidden data-nested-drawer-open:brightness-95',
            // Bleed.
            'after:pointer-events-none after:absolute after:bg-(--drawer-bleed-background,var(--color-popover)) data-[swipe-axis=x]:after:inset-y-0 data-[swipe-axis=x]:after:w-(--bleed) data-[swipe-axis=y]:after:inset-x-0 data-[swipe-axis=y]:after:h-(--bleed) data-[swipe-direction=down]:after:top-full data-[swipe-direction=left]:after:right-full data-[swipe-direction=right]:after:left-full data-[swipe-direction=up]:after:bottom-full',
            // Sizing.
            '[--drawer-content-height:var(--drawer-height,auto)] data-[swipe-axis=x]:[--drawer-content-width:75%] data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-6rem)] data-[swipe-axis=y]:data-snap-points:[--drawer-content-height:100dvh] data-[swipe-axis=x]:sm:[--drawer-content-width:24rem]',
            // Stack.
            '[--bleed:3rem] [--peek:1rem] [--stack-height:var(--drawer-frontmost-height,var(--drawer-height,0px))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-scale-base:max(0,calc(1-(var(--nested-drawers)*var(--stack-step))))] [--stack-scale:clamp(0,calc(var(--stack-scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--stack-shrink:calc(1-var(--stack-scale))] [--stack-step:0.05]',
            // Transitions.
            'data-ending-style:transform-(--closed-transform) data-ending-style:opacity-[0.9999] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-nested-drawer-swiping:duration-0 data-ending-style:data-nested-drawer-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:transform-(--closed-transform) data-swiping:duration-0 data-ending-style:data-swiping:duration-[calc(var(--drawer-swipe-strength)*400ms)]',
            // Axis: y.
            'data-[swipe-axis=y]:inset-x-0 data-[swipe-axis=y]:data-nested-drawer-open:h-(--stack-height)',
            // Axis: x.
            'data-[swipe-axis=x]:inset-y-0 data-[swipe-axis=x]:flex-row',
            // Direction: down.
            'data-[swipe-direction=down]:bottom-0 data-[swipe-direction=down]:origin-bottom data-[swipe-direction=down]:[--closed-transform:translate3d(0,calc(100%+var(--drawer-inset,0px)+2px),0)] data-[swipe-direction=down]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--stack-shrink)*var(--stack-height)))]',
            // Direction: up.
            'data-[swipe-direction=up]:top-0 data-[swipe-direction=up]:origin-top data-[swipe-direction=up]:[--closed-transform:translate3d(0,calc(-100%-var(--drawer-inset,0px)-2px),0)] data-[swipe-direction=up]:[--translate-y:calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--stack-shrink)*var(--stack-height)))]',
            // Direction: left.
            'data-[swipe-direction=left]:left-0 data-[swipe-direction=left]:origin-left data-[swipe-direction=left]:[--closed-transform:translate3d(calc(-100%-var(--drawer-inset,0px)-2px),0,0)] data-[swipe-direction=left]:[--translate-x:calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)+(var(--stack-shrink)*100%))]',
            // Direction: right.
            'data-[swipe-direction=right]:right-0 data-[swipe-direction=right]:origin-right data-[swipe-direction=right]:[--closed-transform:translate3d(calc(100%+var(--drawer-inset,0px)+2px),0,0)] data-[swipe-direction=right]:[--translate-x:calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)-(var(--stack-shrink)*100%))]',
            className,
          )}
          {...props}
        >
          {showSwipeHandle && <DrawerSwipeHandle />}
          <DrawerPrimitive.Content
            data-slot='drawer-content'
            className='flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain rounded-[inherit] transition-opacity duration-300 ease-[cubic-bezier(0.45,1.005,0,1.005)] select-text group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100 group-data-swiping/drawer-popup:select-none'
          >
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  );
}

/**
 * The top of a drawer's content: its `DrawerTitle` and its
 * `DrawerDescription`, centered in a drawer at the bottom or the top.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <DrawerHeader>
 *   <DrawerTitle>Filters</DrawerTitle>
 * </DrawerHeader>
 */
export function DrawerHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const drawer = useContext(DrawerContext);
  const centered = drawer !== undefined && axisOf(drawer.swipeDirection) === 'y';
  return (
    <div
      data-slot='drawer-header'
      className={cn('flex shrink-0 flex-col gap-1 p-3 pb-0', centered && 'text-center', className)}
      {...props}
    />
  );
}

/**
 * The bottom of a drawer's content, at the end of the drawer: its buttons, in
 * a column.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <DrawerFooter>
 *   <Button onClick={apply}>Apply</Button>
 * </DrawerFooter>
 */
export function DrawerFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='drawer-footer'
      className={cn('mt-auto flex shrink-0 flex-col gap-2 p-3 pt-0', className)}
      {...props}
    />
  );
}

/**
 * The title of a drawer, which also names it for assistive technology.
 *
 * @param props The props of Base UI's drawer title.
 * @returns The title.
 *
 * @example
 * <DrawerTitle>Filters</DrawerTitle>
 */
export function DrawerTitle({
  className,
  ...props
}: StyledProps<DrawerPrimitive.Title.Props>): ReactNode {
  return (
    <DrawerPrimitive.Title
      data-slot='drawer-title'
      className={cn('text-sm font-medium text-foreground', className)}
      {...props}
    />
  );
}

/**
 * The description of a drawer, under its title, which also describes it for
 * assistive technology.
 *
 * @param props The props of Base UI's drawer description.
 * @returns The description.
 *
 * @example
 * <DrawerDescription>Shown in the list.</DrawerDescription>
 */
export function DrawerDescription({
  className,
  ...props
}: StyledProps<DrawerPrimitive.Description.Props>): ReactNode {
  return (
    <DrawerPrimitive.Description
      data-slot='drawer-description'
      className={cn('text-xs/relaxed text-balance text-muted-foreground', className)}
      {...props}
    />
  );
}
