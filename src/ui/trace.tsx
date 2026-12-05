import { ChevronRight } from 'lucide-react';
import { type ComponentProps, createContext, type ReactNode, useContext } from 'react';

import { cn } from '../cn';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible';
import type { StyledProps } from './styled-props';
import type { TraceStatus } from './trace-statuses';

// Adapted from shadcn's trace (base-mira), fetched 2026-12-05. Its statuses are
// listed in trace-statuses.ts. Its classes that depend on the status are chosen
// in code from the status prop, and in the title from a context, so that a
// caller's class wins, where shadcn's match data-status, which wins over a
// caller's class. The classes of a link or a button that holds a line are in
// :where(), and a trigger's color while its line has failed is a variable that
// a has- variant sets and a plain class reads, for the same reason, as is an
// icon's margin after a title. A running
// title pulses, where shadcn's shimmers through the shimmer utility of
// shadcn/tailwind.css, which the library does not have. The
// gaps are smaller than shadcn's, and the icon of the collapsible's trigger is
// Lucide's ChevronRight, the icon that shadcn's registry names ChevronRightIcon
// in its icon placeholder, which turns while Base UI's data-panel-open is on
// the trigger, where shadcn's matches aria-expanded.

// The status of the TraceLine around a part.
const TraceStatusContext = createContext<TraceStatus | undefined>(undefined);

// The classes of a line in each status.
const STATUS_CLASSES = {
  running: '',
  error: 'text-destructive in-[a:hover,button:hover]:text-destructive',
  pending: 'opacity-60',
} as const satisfies Record<TraceStatus, string>;

/**
 * A list of steps that something took, such as what an assistant did before it
 * answered: `TraceLine`s, and `TraceCollapsible`s that show more of a step. A
 * `TraceLine` in a link or a button, a direct child, shows its focus ring.
 *
 * @param props The `<div>`'s props.
 * @returns The trace.
 *
 * @example
 * <Trace>
 *   <TraceLine>
 *     <TraceTitle>Looked up the plums</TraceTitle>
 *     <TraceDescription>1.2 s</TraceDescription>
 *   </TraceLine>
 * </Trace>
 */
export function Trace({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='trace'
      className={cn(
        'flex w-full min-w-0 flex-col gap-1 [:where(&>:has(>[data-slot=trace-line]))]:flex [:where(&>:has(>[data-slot=trace-line]))]:w-fit [:where(&>:has(>[data-slot=trace-line]))]:max-w-full [:where(&>:has(>[data-slot=trace-line]))]:min-w-0 [:where(&>:has(>[data-slot=trace-line]))]:rounded-sm [:where(&>:has(>[data-slot=trace-line]))]:text-left [:where(&>:has(>[data-slot=trace-line]))]:outline-none [:where(&>:has(>[data-slot=trace-line]):focus-visible)]:ring-2 [:where(&>:has(>[data-slot=trace-line]):focus-visible)]:ring-ring/30',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `TraceLine`: a `<span>`'s, and its status.
 *
 * @example
 * const props: TraceLineProps = { status: 'running' };
 */
export interface TraceLineProps extends ComponentProps<'span'> {
  /** The status, none when left out: the line is done. */
  readonly status?: TraceStatus;
}

/**
 * One step of a `Trace`: a `TraceIcon`, a `TraceTitle` and a
 * `TraceDescription` in a row of muted text. Its `status` is one of
 * `TRACE_STATUSES`. In a link or a button it shows a pointer, and the text turns
 * to the foreground color on hover.
 *
 * @param props The line's props.
 * @returns The line.
 *
 * @example
 * <TraceLine status='running'>
 *   <TraceTitle>Looking up the plums</TraceTitle>
 * </TraceLine>
 */
export function TraceLine({ className, status, ...props }: TraceLineProps): ReactNode {
  return (
    <TraceStatusContext.Provider value={status}>
      <span
        data-slot='trace-line'
        data-status={status}
        className={cn(
          'flex w-fit max-w-full min-w-0 items-center gap-2 text-xs/relaxed text-muted-foreground transition-colors in-[a,button]:cursor-pointer in-[a:hover,button:hover]:text-foreground',
          status !== undefined && STATUS_CLASSES[status],
          className,
        )}
        {...props}
      />
    </TraceStatusContext.Provider>
  );
}

/**
 * The icon of a `TraceLine`, 14 px wide, which assistive technology skips. After
 * the line's title it takes the place of the gap before it.
 *
 * @param props The `<span>`'s props.
 * @returns The icon's box.
 *
 * @example
 * <TraceIcon><Search /></TraceIcon>
 */
export function TraceIcon({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='trace-icon'
      aria-hidden='true'
      className={cn(
        "ml-(--trace-icon-ml) flex size-3.5 shrink-0 items-center justify-center [--trace-icon-ml:0] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5 [[data-slot=trace-title]~&]:[--trace-icon-ml:--spacing(-1)]",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The text of a `TraceLine`, on one line that ends with an ellipsis. It pulses
 * while the line is running.
 *
 * @param props The `<span>`'s props.
 * @returns The title.
 *
 * @example
 * <TraceTitle>Looked up the plums</TraceTitle>
 */
export function TraceTitle({ className, ...props }: ComponentProps<'span'>): ReactNode {
  const status = useContext(TraceStatusContext);
  return (
    <span
      data-slot='trace-title'
      className={cn(
        'min-w-0 truncate',
        status === 'running' && 'animate-pulse motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}

/**
 * What goes after a `TraceLine`'s title, such as how long the step took, in a
 * lighter color, with digits of equal width.
 *
 * @param props The `<span>`'s props.
 * @returns The description.
 *
 * @example
 * <TraceDescription>1.2 s</TraceDescription>
 */
export function TraceDescription({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='trace-description'
      className={cn('shrink-0 text-muted-foreground/70 tabular-nums', className)}
      {...props}
    />
  );
}

/**
 * A step of a `Trace` that shows more when it is open, the library's
 * `Collapsible`: a `TraceCollapsibleTrigger` with a `TraceLine`, and a
 * `TraceCollapsibleContent`. It takes the collapsible's props, `open` and
 * `onOpenChange` too, where shadcn's types force `onOpenChange` with `open`.
 *
 * @param props The collapsible's props.
 * @returns The collapsible.
 *
 * @example
 * <TraceCollapsible>
 *   <TraceCollapsibleTrigger>
 *     <TraceLine><TraceTitle>Looked up the plums</TraceTitle></TraceLine>
 *   </TraceCollapsibleTrigger>
 *   <TraceCollapsibleContent>Found 3 kinds.</TraceCollapsibleContent>
 * </TraceCollapsible>
 */
export function TraceCollapsible({
  className,
  ...props
}: StyledProps<ComponentProps<typeof Collapsible>>): ReactNode {
  return (
    <Collapsible
      data-slot='trace-collapsible'
      className={cn('flex w-full min-w-0 flex-col', className)}
      {...props}
    />
  );
}

/**
 * The button that opens and closes a `TraceCollapsible`, around its
 * `TraceLine`, with a chevron after it that turns while the collapsible is open.
 * It is in the destructive color when its line has the `'error'` status.
 *
 * @param props The collapsible trigger's props.
 * @returns The trigger.
 *
 * @example
 * <TraceCollapsibleTrigger>
 *   <TraceLine><TraceTitle>Looked up the plums</TraceTitle></TraceLine>
 * </TraceCollapsibleTrigger>
 */
export function TraceCollapsibleTrigger({
  className,
  children,
  ...props
}: StyledProps<ComponentProps<typeof CollapsibleTrigger>>): ReactNode {
  return (
    <CollapsibleTrigger
      data-slot='trace-collapsible-trigger'
      className={cn(
        'group/trace-collapsible-trigger flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-sm text-left text-(--trace-collapsible-trigger-color) transition-colors outline-none [--trace-collapsible-trigger-color:var(--muted-foreground)] hover:[--trace-collapsible-trigger-color:var(--foreground)] focus-visible:ring-2 focus-visible:ring-ring/30 has-[[data-status=error]]:[--trace-collapsible-trigger-color:var(--destructive)]',
        className,
      )}
      {...props}
    >
      {children}
      <TraceIcon className='transition-transform group-data-panel-open/trace-collapsible-trigger:rotate-90'>
        <ChevronRight />
      </TraceIcon>
    </CollapsibleTrigger>
  );
}

/**
 * What a `TraceCollapsible` shows while it is open: a block with a line at its
 * start, below the trigger. Its height animates as it opens and closes. Its
 * `className` goes to the block, and its other props to Base UI's collapsible
 * panel.
 *
 * @param props The collapsible panel's props.
 * @returns The content.
 *
 * @example
 * <TraceCollapsibleContent>Found 3 kinds.</TraceCollapsibleContent>
 */
export function TraceCollapsibleContent({
  className,
  children,
  ...props
}: StyledProps<ComponentProps<typeof CollapsibleContent>>): ReactNode {
  return (
    <CollapsibleContent
      data-slot='trace-collapsible-content'
      className='h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0'
      {...props}
    >
      <div
        data-slot='trace-collapsible-content-inner'
        className={cn(
          'mt-1 mb-1 ml-[calc(--spacing(1.75)-1px)] min-w-0 border-l border-border pr-1 pl-3 wrap-break-word text-muted-foreground',
          className,
        )}
      >
        {children}
      </div>
    </CollapsibleContent>
  );
}
