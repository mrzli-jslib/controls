import { type ComponentProps, type ReactNode, useContext } from 'react';

import { cn } from '../cn';
import type { MessageAlign } from './message-aligns';
import { MessageAlignContext } from './message-context';

// Adapted from shadcn's message (base-mira), fetched 2026-12-05. Its sides are
// listed in message-aligns.ts. The classes that depend on the side are chosen
// from the align prop, and in its parts from a context, so that a caller's
// class wins, where shadcn's match data-align, which wins over a caller's
// class. At the end side the content stands its children at the end through
// its own items-end, which a child's self- class overrides, where shadcn's
// child selector wins over it. The avatar's move beside a footer, and the
// header's and footer's padding beside a ghost bubble, are variables that the
// has- variants set and plain classes read, so that a caller's class wins. The
// gap in its content is 6 px, where shadcn's is 8 px. The avatar's corners
// follow the theme's radius, where shadcn's is rounded-full, and the header and
// footer have a padding of 8 px at their sides, where shadcn's is 10 px.

// The classes of a message on each side.
const MESSAGE_ALIGN_CLASSES = {
  start: '',
  end: 'flex-row-reverse',
} as const satisfies Record<MessageAlign, string>;

// The classes of a message's content on each side: its children stand at the
// end of the column, through the column's own alignment, which a child's
// self- class overrides.
const CONTENT_ALIGN_CLASSES = {
  start: '',
  end: 'items-end',
} as const satisfies Record<MessageAlign, string>;

// The classes of a message's footer on each side.
const FOOTER_ALIGN_CLASSES = {
  start: '',
  end: 'justify-end',
} as const satisfies Record<MessageAlign, string>;

/**
 * A column of `Message`s, such as a conversation, with a gap between them.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <MessageGroup>
 *   <Message>...</Message>
 *   <Message align='end'>...</Message>
 * </MessageGroup>
 */
export function MessageGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='message-group'
      className={cn('flex min-w-0 flex-col gap-1.5', className)}
      {...props}
    />
  );
}

/**
 * The props of `Message`: a `<div>`'s, and the side it stands on.
 *
 * @example
 * const props: MessageProps = { align: 'end' };
 */
export interface MessageProps extends ComponentProps<'div'> {
  /** The side of the conversation, `'start'` when left out. */
  readonly align?: MessageAlign;
}

/**
 * One message of a conversation: a `MessageAvatar` beside a `MessageContent`,
 * which holds a `MessageHeader`, one or more `Bubble`s or `Attachment`s, and a
 * `MessageFooter`. At the `'end'` side, such as a message that the user wrote,
 * it is mirrored: the avatar comes last and the content stands at the end.
 *
 * @param props The message's props.
 * @returns The message.
 *
 * @example
 * <Message align='end'>
 *   <MessageContent>
 *     <Bubble align='end'>
 *       <BubbleContent>Is the build ready?</BubbleContent>
 *     </Bubble>
 *     <MessageFooter>Delivered, 10:42</MessageFooter>
 *   </MessageContent>
 * </Message>
 */
export function Message({ className, align = 'start', ...props }: MessageProps): ReactNode {
  return (
    <MessageAlignContext.Provider value={align}>
      <div
        data-slot='message'
        data-align={align}
        className={cn(
          'group/message relative flex w-full min-w-0 gap-1.5 text-xs/relaxed',
          MESSAGE_ALIGN_CLASSES[align],
          className,
        )}
        {...props}
      />
    </MessageAlignContext.Provider>
  );
}

/**
 * The avatar of a `Message`, a box for an `Avatar` or an icon at the bottom of
 * the message. It moves up beside the bubbles while the message has a
 * `MessageFooter`, so that it stands by the last bubble.
 *
 * @param props The `<div>`'s props.
 * @returns The avatar's box.
 *
 * @example
 * <MessageAvatar>
 *   <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
 * </MessageAvatar>
 */
export function MessageAvatar({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='message-avatar'
      className={cn(
        'flex w-fit min-w-8 shrink-0 translate-y-(--message-avatar-y) items-center justify-center self-end overflow-hidden rounded-md bg-muted [--message-avatar-y:0] group-has-data-[slot=message-footer]/message:[--message-avatar-y:--spacing(-8)]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The column of a `Message` that holds its header, bubbles, attachments and
 * footer. Its children stand at the end of the column in a message that is at
 * the `'end'` side.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <MessageContent>
 *   <MessageHeader>Ada</MessageHeader>
 *   <Bubble><BubbleContent>Hello</BubbleContent></Bubble>
 * </MessageContent>
 */
export function MessageContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const align = useContext(MessageAlignContext);
  return (
    <div
      data-slot='message-content'
      className={cn(
        'flex w-full min-w-0 flex-col gap-1.5 wrap-break-word',
        CONTENT_ALIGN_CLASSES[align],
        className,
      )}
      {...props}
    />
  );
}

/**
 * The line above a `Message`'s bubbles, such as the sender's name. It has no
 * padding at its sides next to a `Bubble` of the `'ghost'` look.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <MessageHeader>Ada, 10:41</MessageHeader>
 */
export function MessageHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='message-header'
      className={cn(
        'flex max-w-full min-w-0 items-center px-(--message-header-px) text-[0.625rem] font-medium text-muted-foreground [--message-header-px:--spacing(2)] group-has-[[data-slot=bubble][data-variant=ghost]]/message:[--message-header-px:0]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The line below a `Message`'s bubbles, such as when it was delivered. It has
 * no padding at its sides next to a `Bubble` of the `'ghost'` look, and its
 * text stands at the end in a message at the `'end'` side.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <MessageFooter>Delivered, 10:42</MessageFooter>
 */
export function MessageFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const align = useContext(MessageAlignContext);
  return (
    <div
      data-slot='message-footer'
      className={cn(
        'flex max-w-full min-w-0 items-center px-(--message-footer-px) text-[0.625rem] font-medium text-muted-foreground [--message-footer-px:--spacing(2)] group-has-[[data-slot=bubble][data-variant=ghost]]/message:[--message-footer-px:0]',
        FOOTER_ALIGN_CLASSES[align],
        className,
      )}
      {...props}
    />
  );
}
