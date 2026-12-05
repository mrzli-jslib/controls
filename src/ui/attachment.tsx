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
import type {
  AttachmentMediaVariant,
  AttachmentOrientation,
  AttachmentSize,
  AttachmentState,
} from './attachment-variants';
import { Button } from './button';

// Adapted from shadcn's attachment (base-mira), fetched 2026-12-05. Its states,
// sizes, orientations and the looks of its media are listed in
// attachment-variants.ts. It is denser than shadcn's, with smaller paddings, a
// gap of 8 px in the sm size, where shadcn's is 10 px,
// a media of 32, 28 and 24 px, where shadcn's are 40, 32 and 28 px, and a
// card of 80 px, 96 px with text, in the vertical orientation, where shadcn's
// are 96 and 120 px. Its corners follow the theme's radius, its border has the
// theme's color, and its focus ring is the button's, 2 px where shadcn's is
// 1 px. The classes that depend on its state, size and orientation are chosen
// in code from its props, and in its parts from a context, so that a caller's
// class wins, where shadcn's match data attributes, which win over a caller's
// class. Its padding and a vertical card's width, which depend on its parts,
// are variables that has- variants set and plain classes read, its hover
// background while it holds a trigger and the classes of an image in its media
// are in :where(), and an attachment in a group snaps to its start through a
// context, where shadcn's group sets it on its children, all so that a caller's
// class wins. A title that is being uploaded or processed pulses, where
// shadcn's shimmers through the shimmer utility of shadcn/tailwind.css, and a
// group leaves out that stylesheet's scroll-fade-x and scrollbar-none too: it
// hides its scrollbar with explicit classes and has no fade at its ends.

interface AttachmentContextValue {
  readonly state: AttachmentState;
  readonly size: AttachmentSize;
  readonly orientation: AttachmentOrientation;
}

// The state, size and orientation of the Attachment around a part. Outside
// one they are the defaults of an attachment.
const AttachmentContext = createContext<AttachmentContextValue>({
  state: 'done',
  size: 'default',
  orientation: 'horizontal',
});

// Whether a part is in an AttachmentGroup, which snaps each attachment to its
// start.
const AttachmentGroupContext = createContext(false);

// The classes of an attachment in each state, at its box.
const STATE_CLASSES = {
  idle: 'border-dashed',
  uploading: '',
  processing: '',
  error: 'border-destructive/30',
  done: '',
} as const satisfies Record<AttachmentState, string>;

// The classes of an attachment of each size: the gap, the text, and the
// padding that depends on which of the media and the content it has, set in
// variables that a plain class reads, so that a caller's padding wins. With a
// media the padding is the same on each side, with only a content it is wider
// at the sides.
const SIZE_CLASSES = {
  default:
    'gap-2 text-xs has-data-[slot=attachment-content]:[--attachment-py:--spacing(1)] has-data-[slot=attachment-content]:not-has-data-[slot=attachment-media]:[--attachment-px:--spacing(2)] has-data-[slot=attachment-media]:[--attachment-px:--spacing(1)] has-data-[slot=attachment-media]:[--attachment-py:--spacing(1)]',
  sm: 'gap-2 text-xs has-data-[slot=attachment-content]:[--attachment-py:--spacing(0.5)] has-data-[slot=attachment-content]:not-has-data-[slot=attachment-media]:[--attachment-px:--spacing(1.5)] has-data-[slot=attachment-media]:[--attachment-px:--spacing(0.5)] has-data-[slot=attachment-media]:[--attachment-py:--spacing(0.5)]',
  xs: 'gap-1.5 rounded-sm text-xs has-data-[slot=attachment-content]:[--attachment-py:--spacing(0.5)] has-data-[slot=attachment-content]:not-has-data-[slot=attachment-media]:[--attachment-px:--spacing(1.5)] has-data-[slot=attachment-media]:[--attachment-px:--spacing(0.5)] has-data-[slot=attachment-media]:[--attachment-py:--spacing(0.5)]',
} as const satisfies Record<AttachmentSize, string>;

// The classes of an attachment in each orientation. A vertical one is wider
// with a content, through a variable that a plain class reads, so that a
// caller's width wins.
const ORIENTATION_CLASSES = {
  horizontal: 'min-w-32 items-center',
  vertical:
    'w-(--attachment-w) flex-col [--attachment-w:--spacing(20)] has-data-[slot=attachment-content]:[--attachment-w:--spacing(24)]',
} as const satisfies Record<AttachmentOrientation, string>;

// The width of a media in an attachment of each size, and its corner.
const MEDIA_SIZE_CLASSES = {
  default: 'w-8',
  sm: 'w-7',
  xs: "w-6 rounded-sm [&_svg:not([class*='size-'])]:size-3.5",
} as const satisfies Record<AttachmentSize, string>;

// The classes of a media in each orientation: in a vertical one it fills the
// card's width, and its icons and spinner are larger. The spinner's size goes
// through the variable that a Spinner reads, which a caller's size replaces.
const MEDIA_ORIENTATION_CLASSES = {
  horizontal: '',
  vertical:
    "w-full *:data-[slot=spinner]:[--spinner-size:--spacing(6)] [&_svg:not([class*='size-'])]:size-6",
} as const satisfies Record<AttachmentOrientation, string>;

// The classes of a media in each look. An image is dimmed unless the
// attachment is waiting or done.
const MEDIA_VARIANT_CLASSES = {
  icon: '',
  image: '[:where(&>img)]:aspect-square [:where(&>img)]:w-full [:where(&>img)]:object-cover',
} as const satisfies Record<AttachmentMediaVariant, string>;

// Whether a media that is an image is dimmed in an attachment in a state.
const DIMS_IMAGE = {
  idle: false,
  uploading: true,
  processing: true,
  error: true,
  done: false,
} as const satisfies Record<AttachmentState, boolean>;

/**
 * The props of `Attachment`: a `<div>`'s, and its state, size and orientation.
 *
 * @example
 * const props: AttachmentProps = { state: 'uploading', size: 'sm' };
 */
export interface AttachmentProps extends ComponentProps<'div'> {
  /** The state, `'done'` when left out. */
  readonly state?: AttachmentState;
  /** The size, `'default'` when left out. */
  readonly size?: AttachmentSize;
  /** The orientation, `'horizontal'` when left out. */
  readonly orientation?: AttachmentOrientation;
}

/**
 * A file that goes with a message, or that is about to: a card with an
 * `AttachmentMedia`, an `AttachmentContent` with its title and description,
 * and `AttachmentActions`. Its `state` is one of `ATTACHMENT_STATES`, its
 * `size` one of `ATTACHMENT_SIZES` and its `orientation` one of
 * `ATTACHMENT_ORIENTATIONS`. An `AttachmentTrigger` makes the whole card
 * press-able.
 *
 * @param props The attachment's props.
 * @returns The attachment.
 *
 * @example
 * <Attachment>
 *   <AttachmentMedia><FileText /></AttachmentMedia>
 *   <AttachmentContent>
 *     <AttachmentTitle>fruit-list.txt</AttachmentTitle>
 *     <AttachmentDescription>2 KB</AttachmentDescription>
 *   </AttachmentContent>
 * </Attachment>
 */
export function Attachment({
  className,
  state = 'done',
  size = 'default',
  orientation = 'horizontal',
  ...props
}: AttachmentProps): ReactNode {
  const inGroup = useContext(AttachmentGroupContext);
  return (
    <AttachmentContext.Provider value={{ state, size, orientation }}>
      <div
        data-slot='attachment'
        data-state={state}
        data-size={size}
        data-orientation={orientation}
        className={cn(
          'group/attachment relative flex w-fit max-w-full min-w-0 shrink-0 flex-wrap rounded-md border border-border bg-card px-(--attachment-px) py-(--attachment-py) text-card-foreground transition-colors [--attachment-px:0] [--attachment-py:0] focus-within:ring-2 focus-within:ring-ring/30 [&:where(:has(>a,>button):hover)]:bg-muted/50',
          inGroup && 'snap-start',
          STATE_CLASSES[state],
          SIZE_CLASSES[size],
          ORIENTATION_CLASSES[orientation],
          className,
        )}
        {...props}
      />
    </AttachmentContext.Provider>
  );
}

/**
 * The props of `AttachmentMedia`: a `<div>`'s, and its look.
 *
 * @example
 * const props: AttachmentMediaProps = { variant: 'image' };
 */
export interface AttachmentMediaProps extends ComponentProps<'div'> {
  /** The look, `'icon'` when left out. */
  readonly variant?: AttachmentMediaVariant;
}

/**
 * The square at the start of an `Attachment`, such as a file's icon or a
 * thumbnail, or a `Spinner` while it is uploaded. It takes its width from the
 * attachment's size, and the whole width of a vertical attachment. In the
 * `'error'` state it is in the destructive color, and its image, with the
 * `'image'` look, is dimmed while the attachment is uploaded, processed or
 * failed.
 *
 * @param props The media's props.
 * @returns The media.
 *
 * @example
 * <AttachmentMedia><FileText /></AttachmentMedia>
 * <AttachmentMedia variant='image'><img src='/fruit.png' alt='' /></AttachmentMedia>
 */
export function AttachmentMedia({
  className,
  variant = 'icon',
  ...props
}: AttachmentMediaProps): ReactNode {
  const { state, size, orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot='attachment-media'
      data-variant={variant}
      className={cn(
        "relative flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        MEDIA_SIZE_CLASSES[size],
        MEDIA_ORIENTATION_CLASSES[orientation],
        state === 'error' && 'bg-destructive/10 text-destructive',
        MEDIA_VARIANT_CLASSES[variant],
        variant === 'image' && DIMS_IMAGE[state] && 'opacity-60',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The text of an `Attachment`, its `AttachmentTitle` and
 * `AttachmentDescription`, which takes the width that the media leaves.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <AttachmentContent>
 *   <AttachmentTitle>fruit-list.txt</AttachmentTitle>
 * </AttachmentContent>
 */
export function AttachmentContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const { orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot='attachment-content'
      className={cn(
        'max-w-full min-w-0 flex-1 leading-tight',
        orientation === 'vertical' && 'px-1',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The name of an `Attachment`, on one line that ends with an ellipsis. It
 * pulses while the attachment is being uploaded or processed.
 *
 * @param props The `<span>`'s props.
 * @returns The title.
 *
 * @example
 * <AttachmentTitle>fruit-list.txt</AttachmentTitle>
 */
export function AttachmentTitle({ className, ...props }: ComponentProps<'span'>): ReactNode {
  const { state } = useContext(AttachmentContext);
  return (
    <span
      data-slot='attachment-title'
      className={cn(
        'block max-w-full min-w-0 truncate font-medium',
        (state === 'uploading' || state === 'processing') &&
          'animate-pulse motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The line under an `Attachment`'s title, such as its size or what went wrong,
 * on one line that ends with an ellipsis. It is in the destructive color in
 * the `'error'` state.
 *
 * @param props The `<span>`'s props.
 * @returns The description.
 *
 * @example
 * <AttachmentDescription>2 KB</AttachmentDescription>
 */
export function AttachmentDescription({ className, ...props }: ComponentProps<'span'>): ReactNode {
  const { state } = useContext(AttachmentContext);
  return (
    <span
      data-slot='attachment-description'
      className={cn(
        'mt-0.5 block max-w-full min-w-0 truncate text-xs',
        state === 'error' ? 'text-destructive/80' : 'text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The buttons at the end of an `Attachment`, such as one that removes it. In a
 * vertical attachment they stand over its top corner.
 *
 * @param props The `<div>`'s props.
 * @returns The actions.
 *
 * @example
 * <AttachmentActions>
 *   <AttachmentAction aria-label='Remove'><X /></AttachmentAction>
 * </AttachmentActions>
 */
export function AttachmentActions({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const { orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot='attachment-actions'
      className={cn(
        'relative z-20 flex shrink-0 items-center',
        orientation === 'vertical' && 'absolute top-2 right-2 gap-1',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A button of an `Attachment`'s actions: the library's `Button`, which is
 * `'ghost'` and `'icon-xs'` unless its `variant` or `size` says otherwise. It
 * needs a name, such as an `aria-label`, when it has only an icon.
 *
 * @param props The button's props.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <AttachmentAction aria-label='Remove'><X /></AttachmentAction>
 */
export function AttachmentAction({
  variant = 'ghost',
  size = 'icon-xs',
  ...props
}: ComponentProps<typeof Button>): ReactNode {
  return <Button data-slot='attachment-action' variant={variant} size={size} {...props} />;
}

/**
 * A button or a link that covers a whole `Attachment`, so that pressing the
 * card does something, such as opening the file. Its `render` prop renders it
 * as another element, such as a link, which then has no `type` unless `type`
 * gives one.
 * Its text names it, or an `aria-label`.
 *
 * @param props The `<button>`'s props, with Base UI's `render` prop.
 * @returns The trigger.
 *
 * @example
 * <Attachment>
 *   <AttachmentContent>
 *     <AttachmentTitle>fruit-list.txt</AttachmentTitle>
 *   </AttachmentContent>
 *   <AttachmentTrigger aria-label='Open fruit-list.txt' />
 * </Attachment>
 */
export function AttachmentTrigger({
  className,
  render,
  type,
  ...props
}: useRender.ComponentProps<'button'>): ReactElement {
  return useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render === undefined ? (type ?? 'button') : type,
        className: cn('absolute inset-0 z-10 outline-none', className),
      },
      props,
    ),
    render,
    state: { slot: 'attachment-trigger' },
  });
}

/**
 * A row of `Attachment`s that scrolls sideways, with its scrollbar hidden and
 * each attachment snapping to its start.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <AttachmentGroup>
 *   <Attachment>...</Attachment>
 *   <Attachment>...</Attachment>
 * </AttachmentGroup>
 */
export function AttachmentGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <AttachmentGroupContext.Provider value>
      <div
        data-slot='attachment-group'
        className={cn(
          'flex min-w-0 snap-x snap-mandatory scroll-px-1 [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain py-1 [&::-webkit-scrollbar]:hidden',
          className,
        )}
        {...props}
      />
    </AttachmentGroupContext.Provider>
  );
}
