import {
  type MessageScrollerScrollable as Scrollable,
  type MessageScrollerScrollOptions as ScrollOptions,
  type MessageScrollerVisibilityState as VisibilityState,
  useMessageScroller as useMessageScrollerPrimitive,
  useMessageScrollerScrollable as useMessageScrollerScrollablePrimitive,
  useMessageScrollerVisibility as useMessageScrollerVisibilityPrimitive,
} from '@shadcn/react/message-scroller';

// The hooks of @shadcn/react's message scroller, from shadcn's message
// scroller (base-mira), fetched 2026-12-05, which re-exports them beside its
// parts. Each is in a function of the library's, in a file of their own,
// since a component file exports only components.

/**
 * How a `useMessageScroller` command scrolls: where the target stands in the
 * viewport (`align`, `'start'` when left out), whether it animates
 * (`behavior`, `'auto'` when left out), and the space it keeps from the edge
 * (`scrollMargin`, the provider's when left out), `@shadcn/react`'s.
 *
 * @example
 * const options: MessageScrollerScrollOptions = { align: 'center', behavior: 'smooth' };
 */
export type MessageScrollerScrollOptions = ScrollOptions;

/**
 * The edges that a message scroller's viewport can scroll toward,
 * `@shadcn/react`'s.
 *
 * @example
 * const { end }: MessageScrollerScrollable = useMessageScrollerScrollable();
 */
export type MessageScrollerScrollable = Scrollable;

/**
 * The messages that a message scroller shows, `@shadcn/react`'s: the anchor of
 * the turn in view, and the visible messages in the order of the page, by
 * their `messageId`.
 *
 * @example
 * const { visibleMessageIds }: MessageScrollerVisibilityState = useMessageScrollerVisibility();
 */
export type MessageScrollerVisibilityState = VisibilityState;

/**
 * The commands of a message scroller, which `useMessageScroller` returns.
 *
 * @example
 * const { scrollToMessage }: MessageScrollerCommands = useMessageScroller();
 */
export type MessageScrollerCommands = ReturnType<typeof useMessageScrollerPrimitive>;

/**
 * The commands of the `MessageScrollerProvider` around a component,
 * `@shadcn/react`'s: scroll to a message by its `messageId`, to the end, or to
 * the start. Each returns `false` when it can't run, such as before the
 * viewport is in the page.
 *
 * @returns The commands.
 *
 * @example
 * const { scrollToEnd } = useMessageScroller();
 * return <Button onClick={() => { scrollToEnd({ behavior: 'smooth' }); }}>Latest</Button>;
 */
export function useMessageScroller(): MessageScrollerCommands {
  return useMessageScrollerPrimitive();
}

/**
 * The edges that the viewport of the `MessageScrollerProvider` around a
 * component can scroll toward, `@shadcn/react`'s.
 *
 * @returns Whether it can scroll toward the start and toward the end.
 *
 * @example
 * const { end } = useMessageScrollerScrollable();
 */
export function useMessageScrollerScrollable(): MessageScrollerScrollable {
  return useMessageScrollerScrollablePrimitive();
}

/**
 * The messages that the `MessageScrollerProvider` around a component shows,
 * `@shadcn/react`'s, for the `MessageScrollerItem`s that have a `messageId`. It
 * tracks them only while a component uses it.
 *
 * @returns The anchor of the turn in view and the visible messages.
 *
 * @example
 * const { currentAnchorId } = useMessageScrollerVisibility();
 */
export function useMessageScrollerVisibility(): MessageScrollerVisibilityState {
  return useMessageScrollerVisibilityPrimitive();
}
