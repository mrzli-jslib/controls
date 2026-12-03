import { formatValue } from '@mrzli-jslib/inspect';
import { cva } from 'class-variance-authority';
import { Children, type ComponentProps, type ReactNode } from 'react';

import { cn } from '../cn';
import type { FieldLegendVariant, FieldOrientation } from './field-variants';
import { Label } from './label';
import { Separator } from './separator';

// Adapted from shadcn's field (base-mira), fetched 2026-12-03, with smaller
// gaps between the fields of a set or a group. Its looks are listed in
// field-variants.ts. A description's text is balanced in a horizontal field,
// as shadcn's class means to, matched with the field's own data-orientation,
// where shadcn's class names a custom variant. A legend's size follows its
// variant prop, so that a caller's size wins. Its errors are worked out by a
// function, not a memo, and drop an error without a message.

/**
 * A group of related fields, a `<fieldset>`: a `FieldLegend` names it, and its
 * fields are in a column.
 *
 * @param props The `<fieldset>`'s props.
 * @returns The set.
 *
 * @example
 * <FieldSet>
 *   <FieldLegend>Account</FieldLegend>
 *   <FieldGroup>...</FieldGroup>
 * </FieldSet>
 */
export function FieldSet({ className, ...props }: ComponentProps<'fieldset'>): ReactNode {
  return (
    <fieldset
      data-slot='field-set'
      className={cn(
        'flex flex-col gap-3 has-[>[data-slot=checkbox-group]]:gap-2 has-[>[data-slot=radio-group]]:gap-2',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `FieldLegend`: the `<legend>`'s, and its look.
 *
 * @example
 * const props: FieldLegendProps = { variant: 'label' };
 */
export interface FieldLegendProps extends ComponentProps<'legend'> {
  /** The look, `'legend'` when left out. */
  readonly variant?: FieldLegendVariant;
}

/**
 * The name of a `FieldSet`, its `<legend>`, in a look of `FIELD_LEGEND_VARIANTS`.
 *
 * @param props The legend's props.
 * @returns The legend.
 *
 * @example
 * <FieldLegend variant='label'>Notifications</FieldLegend>
 */
export function FieldLegend({
  className,
  variant = 'legend',
  ...props
}: FieldLegendProps): ReactNode {
  return (
    <legend
      data-slot='field-legend'
      data-variant={variant}
      className={cn(
        'mb-2 font-medium',
        variant === 'label' ? 'text-xs/relaxed' : 'text-sm',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A column of `Field`s. It is a container for its fields' `'responsive'`
 * orientation, which becomes a row once the group is wide enough.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <FieldGroup>
 *   <Field>...</Field>
 *   <Field>...</Field>
 * </FieldGroup>
 */
export function FieldGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='field-group'
      className={cn(
        'group/field-group @container/field-group flex w-full flex-col gap-3 data-[slot=checkbox-group]:gap-2 *:data-[slot=field-group]:gap-3',
        className,
      )}
      {...props}
    />
  );
}

const variantsOf = cva('group/field flex w-full gap-2 data-[invalid=true]:text-destructive', {
  variants: {
    orientation: {
      vertical: 'flex-col *:w-full [&>.sr-only]:w-auto',
      horizontal:
        'flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
      responsive:
        'flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
    } satisfies Record<FieldOrientation, string>,
  },
  defaultVariants: {
    orientation: 'vertical',
  },
});

/**
 * The props of `Field`: the `<div>`'s, and its orientation.
 *
 * @example
 * const props: FieldProps = { orientation: 'horizontal' };
 */
export interface FieldProps extends ComponentProps<'div'> {
  /** How it lays out its parts, `'vertical'` when left out. */
  readonly orientation?: FieldOrientation;
}

/**
 * One form field: a control with its `FieldLabel`, `FieldDescription` and
 * `FieldError`, laid out as `orientation` says, one of `FIELD_ORIENTATIONS`.
 * It has the role `group`, which an `aria-label` or `aria-labelledby` names. A
 * `FieldContent` groups its label and description beside a control. A field
 * with `data-invalid='true'` has its text in the destructive color, and one
 * with `data-disabled='true'` dims its label and title, the way a `Label` dims
 * in such a group.
 *
 * @param props The field's props.
 * @returns The field.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor='symbol'>Symbol</FieldLabel>
 *   <Input id='symbol' />
 *   <FieldDescription>The ticker, such as AAPL.</FieldDescription>
 * </Field>
 */
export function Field({ className, orientation = 'vertical', ...props }: FieldProps): ReactNode {
  return (
    <div
      // A group of a control and its label, which an aria-label names only
      // with a role: a <fieldset>, which a FieldSet is, would bring a form's
      // group and its default styles to each field.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      data-slot='field'
      data-orientation={orientation}
      className={cn(variantsOf({ orientation }), className)}
      {...props}
    />
  );
}

/**
 * The label and description of a horizontal `Field`, in a column that takes
 * the space beside its control.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <Field orientation='horizontal'>
 *   <Checkbox id='terms' />
 *   <FieldContent>
 *     <FieldLabel htmlFor='terms'>Accept the terms</FieldLabel>
 *     <FieldDescription>You can change this later.</FieldDescription>
 *   </FieldContent>
 * </Field>
 */
export function FieldContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='field-content'
      className={cn('group/field-content flex flex-1 flex-col gap-0.5 leading-snug', className)}
      {...props}
    />
  );
}

/**
 * The label of a `Field`, a `Label`. A label that wraps a whole `Field` is a
 * choice card: it has a border, and a tint while the control in it is checked.
 *
 * @param props The `<label>`'s props.
 * @returns The label.
 *
 * @example
 * <FieldLabel htmlFor='symbol'>Symbol</FieldLabel>
 */
export function FieldLabel({ className, ...props }: ComponentProps<typeof Label>): ReactNode {
  return (
    <Label
      data-slot='field-label'
      className={cn(
        'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-input/40 has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-2 has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/30 *:data-[slot=field]:p-2 dark:has-data-checked:bg-primary/10',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A title in the look of a label that is not a `<label>`, for a `FieldContent`
 * whose control is named by something else.
 *
 * @param props The `<div>`'s props.
 * @returns The title.
 *
 * @example
 * <FieldTitle>Two-factor sign-in</FieldTitle>
 */
export function FieldTitle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='field-label'
      className={cn(
        'flex w-fit items-center gap-2 text-xs/relaxed font-medium group-data-[disabled=true]/field:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The help text of a `Field`, in a muted color, under its control. A link in
 * it is underlined.
 *
 * @param props The `<p>`'s props.
 * @returns The description.
 *
 * @example
 * <FieldDescription>The ticker, such as AAPL.</FieldDescription>
 */
export function FieldDescription({ className, ...props }: ComponentProps<'p'>): ReactNode {
  return (
    <p
      data-slot='field-description'
      className={cn(
        'text-left text-xs/relaxed leading-normal font-normal text-muted-foreground group-data-[orientation=horizontal]/field:text-balance [[data-variant=legend]+&]:-mt-1.5',
        'last:mt-0 nth-last-2:-mt-1',
        '[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A line between the fields of a `FieldGroup`, with optional text in its
 * middle, such as "or".
 *
 * @param props The `<div>`'s props.
 * @returns The separator.
 *
 * @example
 * <FieldSeparator>Or continue with</FieldSeparator>
 */
export function FieldSeparator({
  children,
  className,
  ...props
}: ComponentProps<'div'>): ReactNode {
  const hasContent = Children.toArray(children).length > 0;
  return (
    <div
      data-slot='field-separator'
      data-content={hasContent}
      className={cn(
        'relative -my-2 h-5 text-xs/relaxed group-data-[variant=outline]/field-group:-mb-2',
        className,
      )}
      {...props}
    >
      <Separator className='absolute inset-0 top-1/2' />
      {hasContent && (
        <span
          className='relative mx-auto block w-fit bg-background px-2 text-muted-foreground'
          data-slot='field-separator-content'
        >
          {children}
        </span>
      )}
    </div>
  );
}

/**
 * An error that a `FieldError` shows, such as one of a form library's: an
 * object with a `message`.
 *
 * @example
 * const error: FieldErrorItem = { message: 'Required' };
 */
export interface FieldErrorItem {
  /** What to tell the user. An error without one is not shown. */
  readonly message?: string;
}

/**
 * The props of `FieldError`: the `<div>`'s, and the errors to show.
 *
 * @example
 * const props: FieldErrorProps = { errors: [{ message: 'Required' }] };
 */
export interface FieldErrorProps extends ComponentProps<'div'> {
  /**
   * The errors to show, when `children` is left out. The same message is shown
   * once, and a list when there are several.
   */
  readonly errors?: ReadonlyArray<FieldErrorItem | undefined>;
}

// The distinct messages of the errors that have one, in order.
function messagesOf(errors: FieldErrorProps['errors']): readonly string[] {
  const messages = (errors ?? []).map((error) => error?.message ?? '');
  return [...new Set(messages.filter((message) => message !== ''))];
}

// The messages as text for one, and as a list for several.
function errorsContent(messages: readonly string[]): ReactNode {
  if (messages.length === 1) {
    return messages[0];
  }
  return (
    <ul className='ml-4 flex list-disc flex-col gap-1'>
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}

function checkErrors(errors: unknown): void {
  if (errors === undefined) {
    return;
  }
  if (!Array.isArray(errors)) {
    throw new Error(`'errors' must be an array, got ${formatValue(errors)}`);
  }
  for (const error of errors as readonly unknown[]) {
    if (error === undefined) {
      continue;
    }
    if (typeof error !== 'object' || error === null) {
      throw new Error(`'errors' must have only objects and undefined, got ${formatValue(error)}`);
    }
    if ('message' in error && error.message !== undefined && typeof error.message !== 'string') {
      throw new Error(
        `'errors' must have only messages that are strings, got ${formatValue(error.message)}`,
      );
    }
  }
}

/**
 * The message of a `Field` that is wrong, in the destructive color, with the
 * role `alert`, which assistive technology reads out when it appears. Its
 * `children` are its content, or else it shows the messages of `errors`, as
 * text for one and as a list for several. It shows nothing when it has
 * neither.
 *
 * @param props The error's props.
 * @returns The error, or nothing.
 * @throws {Error} When `errors` is given and is not an array of objects and
 * `undefined`s, whose `message` is a string or left out.
 *
 * @example
 * <FieldError errors={[{ message: 'Enter a symbol' }]} />
 */
export function FieldError({ className, children, errors, ...props }: FieldErrorProps): ReactNode {
  checkErrors(errors);
  const messages = messagesOf(errors);
  const hasChildren = Children.toArray(children).length > 0;
  if (!hasChildren && messages.length === 0) {
    return undefined;
  }
  const content = hasChildren ? children : errorsContent(messages);
  return (
    <div
      role='alert'
      data-slot='field-error'
      className={cn('text-xs/relaxed font-normal text-destructive', className)}
      {...props}
    >
      {content}
    </div>
  );
}
