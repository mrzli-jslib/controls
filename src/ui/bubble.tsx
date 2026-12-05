import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';

import { cn } from '../cn';
import type { BubbleAlign, BubbleReactionsAlign, BubbleReactionsSide } from './bubble-places';
import type { BubbleVariant } from './bubble-variants';
import { MessageAlignContext } from './message-context';

// Adapted from shadcn's bubble (base-mira), fetched 2026-12-05. Its looks are
// listed in bubble-variants.ts, and its sides and its reactions' places in
// bubble-places.ts. The colors of a look are chosen in code and put on the
// bubble's content from a context, so that a caller's class on the content wins,
// where shadcn's are child selectors on the bubble, which win over a caller's
// class. The same goes for the side. A bubble also stands at the end in a message
// at the end side, through the message's context, and its data-align holds the
// side it stands on. The reactions' padding, which they lose while they hold a
// button, is a variable that a has- variant sets and a plain class reads, so
// that a caller's padding wins. The content's classes for a button or a link,
// other than its hover and focus, are in :where(), so that a caller's class
// wins. Its corners follow the theme's radius, where shadcn's reactions are
// rounded-full, and its content has a padding of 8 px at its sides and 4 px
// above and below, where shadcn's are 10 px and 6 px.

interface BubbleContextValue {
  readonly variant: BubbleVariant;
  readonly align: BubbleAlign;
}

// The look and the side of the Bubble around its content. Outside a Bubble they
// are the defaults of one.
const BubbleContext = createContext<BubbleContextValue>({ variant: 'default', align: 'start' });

// The classes of a bubble's content in each look. The tinted look's colors come
// from the primary color, relative to it.
const CONTENT_VARIANT_CLASSES = {
  default: 'bg-primary text-primary-foreground [&:where(button:hover,a:hover)]:bg-primary/80',
  secondary:
    'bg-secondary text-secondary-foreground [&:where(button:hover,a:hover)]:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
  muted:
    'bg-muted [&:where(button:hover,a:hover)]:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]',
  tinted:
    'bg-[oklch(from_var(--primary)_0.93_calc(c*0.4)_h)] text-foreground dark:bg-[oklch(from_var(--primary)_0.3_calc(c*0.4)_h)] [&:where(button:hover,a:hover)]:bg-[oklch(from_var(--primary)_0.88_calc(c*0.5)_h)] dark:[&:where(button:hover,a:hover)]:bg-[oklch(from_var(--primary)_0.35_calc(c*0.5)_h)]',
  outline:
    'border-border bg-background [&:where(button:hover,a:hover)]:bg-muted [&:where(button:hover,a:hover)]:text-foreground dark:[&:where(button:hover,a:hover)]:bg-input/30',
  ghost:
    'rounded-none bg-transparent p-0 [&:where(button:hover,a:hover)]:bg-muted [&:where(button:hover,a:hover)]:text-foreground dark:[&:where(button:hover,a:hover)]:bg-muted/50',
  destructive:
    'bg-destructive/10 text-destructive dark:bg-destructive/20 [&:where(button:hover,a:hover)]:bg-destructive/20 dark:[&:where(button:hover,a:hover)]:bg-destructive/30',
} as const satisfies Record<BubbleVariant, string>;

// The classes of a bubble's reactions at each edge and each corner.
const REACTIONS_SIDE_CLASSES = {
  top: 'top-0 -translate-y-3/4',
  bottom: 'bottom-0 translate-y-3/4',
} as const satisfies Record<BubbleReactionsSide, string>;
const REACTIONS_ALIGN_CLASSES = {
  start: 'left-2',
  end: 'right-2',
} as const satisfies Record<BubbleReactionsAlign, string>;

/**
 * A column of `Bubble`s, such as the several bubbles of one message, with a
 * gap between them.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <BubbleGroup>
 *   <Bubble><BubbleContent>First</BubbleContent></Bubble>
 *   <Bubble><BubbleContent>Second</BubbleContent></Bubble>
 * </BubbleGroup>
 */
export function BubbleGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='bubble-group'
      className={cn('flex min-w-0 flex-col gap-2', className)}
      {...props}
    />
  );
}

/**
 * The props of `Bubble`: a `<div>`'s, its look, and the side it stands on.
 *
 * @example
 * const props: BubbleProps = { variant: 'muted', align: 'end' };
 */
export interface BubbleProps extends ComponentProps<'div'> {
  /** The look, `'default'` (filled with the primary color) when left out. */
  readonly variant?: BubbleVariant;
  /**
   * The side of the conversation, `'start'` when left out. A bubble in a
   * `Message` at the `'end'` side stands at the end whatever it says.
   */
  readonly align?: BubbleAlign;
}

/**
 * A bubble of a conversation: a box that holds a `BubbleContent`, which has
 * the text, and, at one of its edges, `BubbleReactions`. It is as wide as its
 * content, at most 80% of the width it has. Its `variant` is one of
 * `BUBBLE_VARIANTS`.
 *
 * @param props The bubble's props.
 * @returns The bubble.
 *
 * @example
 * <Bubble variant='muted'>
 *   <BubbleContent>The orange crate is in the kitchen.</BubbleContent>
 *   <BubbleReactions><span>+1</span></BubbleReactions>
 * </Bubble>
 */
export function Bubble({
  className,
  variant = 'default',
  align = 'start',
  ...props
}: BubbleProps): ReactNode {
  const messageAlign = useContext(MessageAlignContext);
  const standsAtEnd = align === 'end' || messageAlign === 'end';
  return (
    <BubbleContext.Provider value={{ variant, align: standsAtEnd ? 'end' : 'start' }}>
      <div
        data-slot='bubble'
        data-variant={variant}
        data-align={standsAtEnd ? 'end' : 'start'}
        className={cn(
          'group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1',
          standsAtEnd && 'self-end',
          variant === 'ghost' && 'max-w-full',
          className,
        )}
        {...props}
      />
    </BubbleContext.Provider>
  );
}

/**
 * The box of a `Bubble` that holds its text, with the colors of the bubble's
 * look. Its `render` prop renders it as another element, such as a `<button>`
 * or a link, which then also shows the hover and the focus.
 *
 * @param props The `<div>`'s props, with Base UI's `render` prop.
 * @returns The content.
 *
 * @example
 * <BubbleContent>See you at noon.</BubbleContent>
 * <BubbleContent render={<a href='/recipes/plum-cake' />}>Plum cake</BubbleContent>
 */
export function BubbleContent({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): ReactElement {
  const { variant, align } = useContext(BubbleContext);
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn(
          'w-fit max-w-full min-w-0 overflow-hidden rounded-md border border-transparent px-2 py-1 text-xs/relaxed wrap-break-word [&:where(button:focus-visible,a:focus-visible)]:border-ring [&:where(button:focus-visible,a:focus-visible)]:ring-2 [&:where(button:focus-visible,a:focus-visible)]:ring-ring/30 [:where(&:is(button))]:text-left [:where(&:is(button,a))]:transition-colors [:where(&:is(button,a))]:outline-none',
          align === 'end' && 'self-end',
          CONTENT_VARIANT_CLASSES[variant],
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'bubble-content' },
  });
}

/**
 * The props of `BubbleReactions`: a `<div>`'s, and the edge and the corner it
 * stands at.
 *
 * @example
 * const props: BubbleReactionsProps = { side: 'top', align: 'start' };
 */
export interface BubbleReactionsProps extends ComponentProps<'div'> {
  /** The edge of the bubble, `'bottom'` when left out. */
  readonly side?: BubbleReactionsSide;
  /** The corner of the bubble, `'end'` when left out. */
  readonly align?: BubbleReactionsAlign;
}

/**
 * The reactions to a `Bubble`, such as emoji with counts, in a small pill over
 * one of its edges, at one of its corners. A button in it fills the pill.
 *
 * @param props The reactions' props.
 * @returns The reactions.
 *
 * @example
 * <BubbleReactions side='bottom' align='end'>
 *   <span>+2</span>
 * </BubbleReactions>
 */
export function BubbleReactions({
  className,
  side = 'bottom',
  align = 'end',
  ...props
}: BubbleReactionsProps): ReactNode {
  return (
    <div
      data-slot='bubble-reactions'
      data-align={align}
      data-side={side}
      className={cn(
        'absolute z-10 flex w-fit shrink-0 items-center justify-center gap-1 rounded-md bg-muted px-(--bubble-reactions-px) py-(--bubble-reactions-py) text-xs ring-2 ring-card [--bubble-reactions-px:--spacing(1.5)] [--bubble-reactions-py:--spacing(0.5)] has-[button]:[--bubble-reactions-px:0] has-[button]:[--bubble-reactions-py:0]',
        REACTIONS_SIDE_CLASSES[side],
        REACTIONS_ALIGN_CLASSES[align],
        className,
      )}
      {...props}
    />
  );
}
