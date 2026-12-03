import { Progress as ProgressPrimitive } from '@base-ui/react/progress';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's progress (base-mira), fetched 2026-12-03. Its
// children come before its track, as shadcn's do.

/**
 * A progress bar, Base UI's: an element with the progressbar role, with a
 * track whose filled part follows `value`, after its children, such as a
 * `ProgressLabel` and a `ProgressValue`. It is named by its `ProgressLabel`, or
 * by `aria-label`.
 *
 * @param props The bar's props: Base UI's progress root's, such as `value`,
 * which is a number or `null` for a bar of unknown progress, `min`, `max`
 * and `format`.
 * @returns The bar.
 *
 * @example
 * <Progress value={40} className='w-64'>
 *   <ProgressLabel>Uploading</ProgressLabel>
 *   <ProgressValue />
 * </Progress>
 */
export function Progress({
  className,
  children,
  ...props
}: StyledProps<ProgressPrimitive.Root.Props>): ReactNode {
  return (
    <ProgressPrimitive.Root
      data-slot='progress'
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}

/**
 * A track, the part of a `Progress` that holds the filled part. A `Progress`
 * renders its own after its children; this one is for a caller that places
 * another inside the `Progress`, since Base UI's track works only there.
 *
 * @param props The track's props: Base UI's progress track's.
 * @returns The track.
 *
 * @example
 * <Progress value={40}>
 *   <ProgressTrack className='h-2'><ProgressIndicator /></ProgressTrack>
 * </Progress>
 */
export function ProgressTrack({
  className,
  ...props
}: StyledProps<ProgressPrimitive.Track.Props>): ReactNode {
  return (
    <ProgressPrimitive.Track
      className={cn(
        'relative flex h-1 w-full items-center overflow-x-hidden rounded-md bg-muted',
        className,
      )}
      data-slot='progress-track'
      {...props}
    />
  );
}

/**
 * The filled part of a `ProgressTrack`, inside a `Progress`.
 *
 * @param props The indicator's props: Base UI's progress indicator's.
 * @returns The indicator.
 *
 * @example
 * <Progress value={40}>
 *   <ProgressTrack><ProgressIndicator /></ProgressTrack>
 * </Progress>
 */
export function ProgressIndicator({
  className,
  ...props
}: StyledProps<ProgressPrimitive.Indicator.Props>): ReactNode {
  return (
    <ProgressPrimitive.Indicator
      data-slot='progress-indicator'
      className={cn('h-full bg-primary transition-all', className)}
      {...props}
    />
  );
}

/**
 * The label of a `Progress`, which names it.
 *
 * @param props The label's props: Base UI's progress label's.
 * @returns The label.
 *
 * @example
 * <ProgressLabel>Uploading</ProgressLabel>
 */
export function ProgressLabel({
  className,
  ...props
}: StyledProps<ProgressPrimitive.Label.Props>): ReactNode {
  return (
    <ProgressPrimitive.Label
      className={cn('text-xs/relaxed font-medium', className)}
      data-slot='progress-label'
      {...props}
    />
  );
}

/**
 * The formatted value of a `Progress`, at the end of its row, such as `40%`.
 * Its child, a function of the formatted and the raw value, replaces the text.
 *
 * @param props The value's props: Base UI's progress value's.
 * @returns The value.
 *
 * @example
 * <ProgressValue>{(formatted) => `${formatted} done`}</ProgressValue>
 */
export function ProgressValue({
  className,
  ...props
}: StyledProps<ProgressPrimitive.Value.Props>): ReactNode {
  return (
    <ProgressPrimitive.Value
      className={cn('ml-auto text-xs/relaxed text-muted-foreground tabular-nums', className)}
      data-slot='progress-value'
      {...props}
    />
  );
}
