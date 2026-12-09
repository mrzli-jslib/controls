import { MessageScroller as MessageScrollerPrimitive } from '@shadcn/react/message-scroller';
import { ArrowDown, ArrowUp } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { Button, type ButtonProps } from './button';
import type { MessageScrollerButtonDirection } from './message-scroller-directions';

// Adapted from shadcn's message scroller (base-mira), fetched 2026-12-05, on
// @shadcn/react's message scroller. Its hooks are in use-message-scroller.ts,
// and its button's directions in message-scroller-directions.ts. The
// viewport's thin scrollbar, its stable gutter and the scrollbar hidden while
// it scrolls itself are explicit classes, where shadcn's are utilities of
// shadcn/tailwind.css, and it has no fade at its bottom (scroll-fade-b), a
// utility of that stylesheet too. The gap between messages is 12 px, where
// shadcn's is 24 px. The button's place and icon are chosen in code from its
// direction, an ArrowUp toward the start, so that a caller's class wins, where
// shadcn's match data-direction, which wins over a caller's class, and turn
// the icon with a child selector. It stands 8 px from the edge, where shadcn's
// stands 16 px from it, and is always the library's Button, which takes a
// caller's className, so it takes no render prop, where shadcn's gives the
// className to the part, whose docs don't say how it merges with the classes
// of the element in its render prop.

/**
 * The state of a message scroller, `@shadcn/react`'s provider: where its
 * viewport starts, whether it follows new messages, and the commands and
 * state that its hooks give. It renders no element.
 *
 * @param props The provider's props, such as `defaultScrollPosition`
 * (`'end'` when left out), `autoScroll` and `scrollPreviousItemPeek`.
 * @returns The provider.
 *
 * @example
 * <MessageScrollerProvider autoScroll>
 *   <MessageScroller>...</MessageScroller>
 * </MessageScrollerProvider>
 */
export function MessageScrollerProvider(
  props: ComponentProps<typeof MessageScrollerPrimitive.Provider>,
): ReactNode {
  return <MessageScrollerPrimitive.Provider {...props} />;
}

/**
 * The frame of a conversation that scrolls, `@shadcn/react`'s message
 * scroller: a `MessageScrollerViewport` with its `MessageScrollerContent`,
 * and the `MessageScrollerButton`s over it. It fills its box, which needs a
 * height of its own. It has `data-scrollable`, which holds the edges that it
 * can scroll toward, for an app's own classes.
 *
 * @param props The `<div>`'s props.
 * @returns The scroller.
 *
 * @example
 * <div className='h-64'>
 *   <MessageScroller>
 *     <MessageScrollerViewport>
 *       <MessageScrollerContent>...</MessageScrollerContent>
 *     </MessageScrollerViewport>
 *     <MessageScrollerButton />
 *   </MessageScroller>
 * </div>
 */
export function MessageScroller({
  className,
  ...props
}: ComponentProps<typeof MessageScrollerPrimitive.Root>): ReactNode {
  return (
    <MessageScrollerPrimitive.Root
      data-slot='message-scroller'
      className={cn(
        'group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The part of a `MessageScroller` that scrolls, `@shadcn/react`'s viewport, a
 * region named "Messages" that the keyboard scrolls. It keeps the visible
 * message in place when older messages come before it, unless
 * `preserveScrollOnPrepend` is `false`, and stays hidden until it stands where
 * the provider's `defaultScrollPosition` says.
 *
 * @param props The `<div>`'s props, and `preserveScrollOnPrepend`.
 * @returns The viewport.
 *
 * @example
 * <MessageScrollerViewport aria-label='Conversation'>...</MessageScrollerViewport>
 */
export function MessageScrollerViewport({
  className,
  ...props
}: ComponentProps<typeof MessageScrollerPrimitive.Viewport>): ReactNode {
  return (
    <MessageScrollerPrimitive.Viewport
      data-slot='message-scroller-viewport'
      className={cn(
        'size-full min-h-0 min-w-0 [scrollbar-width:thin] [scrollbar-gutter:stable] overflow-y-auto overscroll-contain contain-content data-autoscrolling:[scrollbar-color:transparent_transparent] data-pending-scroll:invisible',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The column of a `MessageScroller`'s messages, `@shadcn/react`'s content, a
 * log that assistive technology reads out as messages are added, 12 px
 * apart. Give it `aria-busy` while a message streams in.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <MessageScrollerContent>
 *   <MessageScrollerItem messageId='1'>...</MessageScrollerItem>
 * </MessageScrollerContent>
 */
export function MessageScrollerContent({
  className,
  ...props
}: ComponentProps<typeof MessageScrollerPrimitive.Content>): ReactNode {
  return (
    <MessageScrollerPrimitive.Content
      data-slot='message-scroller-content'
      className={cn('flex h-max min-h-full flex-col gap-3', className)}
      {...props}
    />
  );
}

/**
 * A message of a `MessageScroller`, `@shadcn/react`'s item. Its `messageId`
 * lets `useMessageScroller` scroll to it and `useMessageScrollerVisibility`
 * report it, and `scrollAnchor` marks it as the start of a turn, such as a
 * question the user asked. The browser skips drawing it while it is far
 * outside the viewport.
 *
 * @param props The `<div>`'s props, `messageId` and `scrollAnchor`
 * (`false` when left out).
 * @returns The item.
 *
 * @example
 * <MessageScrollerItem messageId='42' scrollAnchor>...</MessageScrollerItem>
 */
export function MessageScrollerItem({
  className,
  scrollAnchor = false,
  ...props
}: ComponentProps<typeof MessageScrollerPrimitive.Item>): ReactNode {
  return (
    <MessageScrollerPrimitive.Item
      data-slot='message-scroller-item'
      scrollAnchor={scrollAnchor}
      className={cn(
        'min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `MessageScrollerButton`: `@shadcn/react`'s button's, the end it
 * scrolls to, and the look and size of its `Button`.
 *
 * @example
 * const props: MessageScrollerButtonProps = { direction: 'start' };
 */
export interface MessageScrollerButtonProps
  extends
    Omit<ComponentProps<typeof MessageScrollerPrimitive.Button>, 'direction' | 'render'>,
    Pick<ButtonProps, 'variant' | 'size'> {
  /** The end it scrolls to, `'end'` when left out. */
  readonly direction?: MessageScrollerButtonDirection;
}

// The classes of a button by the end it scrolls to: its place, and where it
// slides to while it hides.
const BUTTON_DIRECTION_CLASSES = {
  start: 'top-2 data-[active=false]:-translate-y-full',
  end: 'bottom-2 data-[active=false]:translate-y-full',
} as const satisfies Record<MessageScrollerButtonDirection, string>;

/**
 * A button over a `MessageScroller` that scrolls it to its latest message, at
 * the bottom's middle, or to its first one, at the top's middle, with
 * `direction='start'`. It shows only while there is something to scroll
 * toward, and is out of the tab order otherwise. Its icon is an arrow that
 * points to its end, and its name for assistive technology "Scroll to end" or
 * "Scroll to start", unless it has children. It is a `Button`, a small square
 * of the secondary look when its `variant` and `size` are left out.
 *
 * @param props The button's props.
 * @returns The button.
 *
 * @example
 * <MessageScrollerButton />
 */
export function MessageScrollerButton({
  direction = 'end',
  className,
  children,
  variant = 'secondary',
  size = 'icon-sm',
  ...props
}: MessageScrollerButtonProps): ReactNode {
  const classes = cn(
    'absolute inset-s-1/2 -translate-x-1/2 border-border bg-background text-foreground transition-[translate,scale,opacity] duration-200 hover:bg-muted hover:text-foreground data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] rtl:translate-x-1/2',
    BUTTON_DIRECTION_CLASSES[direction],
    className,
  );
  return (
    <MessageScrollerPrimitive.Button
      data-slot='message-scroller-button'
      direction={direction}
      render={<Button variant={variant} size={size} className={classes} />}
      {...props}
    >
      {children ?? (
        <>
          {direction === 'end' ? <ArrowDown /> : <ArrowUp />}
          <span className='sr-only'>
            {direction === 'end' ? 'Scroll to end' : 'Scroll to start'}
          </span>
        </>
      )}
    </MessageScrollerPrimitive.Button>
  );
}
