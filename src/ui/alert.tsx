import { cva } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import type { AlertVariant } from './alert-variants';

// Adapted from shadcn's alert (base-mira), fetched 2026-12-03. Its looks are
// listed in alert-variants.ts. Its box has the theme's border color, which
// shadcn sets on every element in a base style that the library leaves to the
// app, and its corners follow the theme's radius.

const variantsOf = cva(
  "group/alert relative grid w-full gap-0.5 rounded-lg border border-border px-2 py-1.5 text-left text-xs/relaxed has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-1.5 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground',
        destructive:
          'bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current',
      } satisfies Record<AlertVariant, string>,
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

/**
 * The props of `Alert`: the `<div>`'s, and its look.
 *
 * @example
 * const props: AlertProps = { variant: 'destructive' };
 */
export interface AlertProps extends ComponentProps<'div'> {
  /** The look, `'default'` when left out. */
  readonly variant?: AlertVariant;
}

/**
 * A box that tells the user something that needs attention, with the role
 * `alert`, which assistive technology reads out when it appears. It has an
 * optional icon first, an `AlertTitle`, an `AlertDescription` and an
 * `AlertAction`.
 *
 * @param props The alert's props.
 * @returns The alert.
 *
 * @example
 * <Alert variant='destructive'>
 *   <TriangleAlert />
 *   <AlertTitle>The save failed</AlertTitle>
 *   <AlertDescription>Check the connection and try again.</AlertDescription>
 *   <AlertAction><Button size='xs'>Retry</Button></AlertAction>
 * </Alert>
 */
export function Alert({ className, variant, ...props }: AlertProps): ReactNode {
  return (
    <div
      data-slot='alert'
      role='alert'
      className={cn(variantsOf({ variant }), className)}
      {...props}
    />
  );
}

/**
 * The title of an `Alert`, in medium weight.
 *
 * @param props The `<div>`'s props.
 * @returns The title.
 *
 * @example
 * <AlertTitle>The save failed</AlertTitle>
 */
export function AlertTitle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='alert-title'
      className={cn(
        'font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The text of an `Alert` under its title, in a muted color.
 *
 * @param props The `<div>`'s props.
 * @returns The description.
 *
 * @example
 * <AlertDescription>Check the connection and try again.</AlertDescription>
 */
export function AlertDescription({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='alert-description'
      className={cn(
        'text-xs/relaxed text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Something at the top right of an `Alert`, such as a button. The alert
 * leaves room for it.
 *
 * @param props The `<div>`'s props.
 * @returns The action.
 *
 * @example
 * <AlertAction><Button size='xs'>Retry</Button></AlertAction>
 */
export function AlertAction({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='alert-action'
      className={cn('absolute top-1.5 right-2', className)}
      {...props}
    />
  );
}
