import { Questionnaire as QuestionnairePrimitive } from '@shadcn/react/questionnaire';
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import type { ButtonProps } from './button';
import { buttonVariants } from './button-variants';

// Adapted from shadcn's questionnaire (base-mira), fetched 2026-12-05, on
// @shadcn/react's questionnaire, whose documented data attributes its classes
// match, such as a choice's data-checked and data-type. It is denser than
// shadcn's: the gap between its parts is 12 px and within an item 8 px, where
// shadcn's are 16 px and 12 px, a choice is at least 32 px tall with a padding
// of 6 px above and below and 8 px at its sides, where shadcn's is 44 px with
// 10 px and 12 px, and the input, the actions and the buttons leave out
// shadcn's 44 px height on a narrow screen. A choice's box follows the
// theme's radius in both of its types, where shadcn's indicator is
// rounded-[4px], and rounded-full for a radio. The title takes no
// cn-font-heading, the shadcn CLI's style hook, and its margin below it
// without a description goes through a variable that its :has() condition
// sets and a plain class reads, so that a caller's margin wins. The input
// has no box around it, which shadcn's adds without classes that use it. The
// check is Lucide's Check. The actions leave out shadcn's data-size and
// data-variant, which no class reads, and take no render prop, since
// @shadcn/react's docs don't say how a part's className merges with the
// classes of the element in it.

/**
 * A questionnaire, `@shadcn/react`'s: a `<form>` that asks its
 * `QuestionnaireItem`s one at a time, with buttons and keys that move between
 * them, validates each before it moves on, and submits the answers as the
 * form's data. Its items' names are the answers' fields, read with `FormData`
 * in `onSubmit`. With `shortcuts`, letters or numbers pick the choices.
 *
 * @param props The `<form>`'s props, and `@shadcn/react`'s, such as
 * `defaultItem`, `item`, `onItemChange` and `shortcuts`.
 * @returns The questionnaire.
 *
 * @example
 * <Questionnaire onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
 *   <QuestionnaireItem name='fruit' required>...</QuestionnaireItem>
 * </Questionnaire>
 */
export function Questionnaire({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Root>): ReactNode {
  return (
    <QuestionnairePrimitive.Root
      data-slot='questionnaire'
      className={cn('flex w-full min-w-0 flex-col gap-3', className)}
      {...props}
    />
  );
}

/**
 * The progress of a `Questionnaire`, `@shadcn/react`'s: a progress bar named
 * "Questionnaire progress" that shows "Question 2 of 5", unless it has
 * children.
 *
 * @param props The `<div>`'s props.
 * @returns The progress.
 *
 * @example
 * <QuestionnaireProgress />
 */
export function QuestionnaireProgress({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Progress>): ReactNode {
  return (
    <QuestionnairePrimitive.Progress
      data-slot='questionnaire-progress'
      className={cn(
        'min-h-[1lh] w-fit min-w-[14ch] text-[0.625rem] font-medium text-muted-foreground tabular-nums',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A question of a `Questionnaire`, `@shadcn/react`'s item: a `<fieldset>` with
 * a `QuestionnaireTitle`, `QuestionnaireChoices` and a `QuestionnaireError`,
 * shown while it is the current question. Its `name` is the field of its
 * answers. It must be answered when `required`, and takes several choices when
 * `multiple`.
 *
 * @param props The `<fieldset>`'s props, and `@shadcn/react`'s, such as
 * `name`, `required`, `multiple` and `onStatusChange`.
 * @returns The item.
 *
 * @example
 * <QuestionnaireItem name='fruit' required>
 *   <QuestionnaireTitle>Which fruit do you like?</QuestionnaireTitle>
 *   <QuestionnaireChoices>...</QuestionnaireChoices>
 * </QuestionnaireItem>
 */
export function QuestionnaireItem({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Item>): ReactNode {
  return (
    <QuestionnairePrimitive.Item
      data-slot='questionnaire-item'
      className={cn('flex min-w-0 flex-col gap-2 border-0 p-0 outline-none', className)}
      {...props}
    />
  );
}

/**
 * The question of a `QuestionnaireItem`, `@shadcn/react`'s title, a
 * `<legend>`. It stands 8 px above the choices when the item has no
 * `QuestionnaireDescription`.
 *
 * @param props The `<legend>`'s props.
 * @returns The title.
 *
 * @example
 * <QuestionnaireTitle>Which fruit do you like?</QuestionnaireTitle>
 */
export function QuestionnaireTitle({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Title>): ReactNode {
  return (
    <QuestionnairePrimitive.Title
      data-slot='questionnaire-title'
      className={cn(
        'mb-(--questionnaire-title-mb) text-sm font-semibold text-pretty [--questionnaire-title-mb:--spacing(2)] [&:has(~[data-slot=questionnaire-description])]:[--questionnaire-title-mb:0]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * More about the question of a `QuestionnaireItem`, `@shadcn/react`'s
 * description, a `<p>` that describes the item for assistive technology.
 *
 * @param props The `<p>`'s props.
 * @returns The description.
 *
 * @example
 * <QuestionnaireDescription>Pick one.</QuestionnaireDescription>
 */
export function QuestionnaireDescription({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Description>): ReactNode {
  return (
    <QuestionnairePrimitive.Description
      data-slot='questionnaire-description'
      className={cn('text-xs/relaxed text-pretty text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * The answers of a `QuestionnaireItem`, `@shadcn/react`'s choices: a column of
 * `QuestionnaireChoice`s, or a `QuestionnaireInput`, 6 px apart.
 *
 * @param props The `<div>`'s props.
 * @returns The choices.
 *
 * @example
 * <QuestionnaireChoices>
 *   <QuestionnaireChoice value='apple'>Apple</QuestionnaireChoice>
 * </QuestionnaireChoices>
 */
export function QuestionnaireChoices({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Choices>): ReactNode {
  return (
    <QuestionnairePrimitive.Choices
      data-slot='questionnaire-choices'
      className={cn('group/questionnaire-choices grid min-w-0 gap-1.5', className)}
      {...props}
    />
  );
}

/**
 * An answer of a `QuestionnaireItem`, `@shadcn/react`'s choice: a `<label>`
 * around a hidden radio button, or a checkbox in an item that is `multiple`,
 * with a box that shows whether it is picked, its children, and its
 * shortcut's key when the questionnaire has `shortcuts`.
 *
 * @param props The `<label>`'s props, and `@shadcn/react`'s, such as `value`,
 * `checked`, `defaultChecked`, `disabled` and `onChange`.
 * @returns The choice.
 *
 * @example
 * <QuestionnaireChoice value='apple'>
 *   Apple
 *   <QuestionnaireChoiceDescription>Crisp and sweet.</QuestionnaireChoiceDescription>
 * </QuestionnaireChoice>
 */
export function QuestionnaireChoice({
  children,
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Choice>): ReactNode {
  return (
    <QuestionnairePrimitive.Choice
      data-slot='questionnaire-choice'
      className={cn(
        'group/questionnaire-choice relative flex min-h-8 cursor-pointer items-start gap-2 rounded-xl border border-input px-2 py-1.5 text-start text-xs/relaxed transition-colors outline-none select-none hover:bg-input/40 has-[>input:focus-visible]:border-ring has-[>input:focus-visible]:ring-2 has-[>input:focus-visible]:ring-ring/30 data-checked:border-primary/40 data-checked:bg-primary/10 data-invalid:border-destructive',
        'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <QuestionnairePrimitive.ChoiceInput
        data-slot='questionnaire-choice-input'
        className='absolute inset-0 z-10 size-full cursor-pointer opacity-0'
      />
      <span
        aria-hidden='true'
        data-slot='questionnaire-choice-indicator'
        className='pointer-events-none relative flex size-4 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center rounded-sm border border-input group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-checked/questionnaire-choice:border-primary group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground dark:bg-input/30 dark:group-data-checked/questionnaire-choice:bg-primary'
      >
        <span
          data-slot='questionnaire-choice-indicator-dot'
          className='hidden size-2 rounded-xs bg-primary-foreground group-data-checked/questionnaire-choice:block group-data-[type=checkbox]/questionnaire-choice:hidden'
        />
        <Check
          data-slot='questionnaire-choice-indicator-check'
          className='hidden size-3.5 group-data-checked/questionnaire-choice:block group-data-[type=radio]/questionnaire-choice:hidden'
        />
      </span>
      <QuestionnairePrimitive.ChoiceLabel
        data-slot='questionnaire-choice-label'
        className='flex min-w-0 flex-1 flex-col gap-0.5 leading-snug'
      >
        {children}
      </QuestionnairePrimitive.ChoiceLabel>
      <QuestionnairePrimitive.ChoiceShortcut
        data-slot='questionnaire-choice-shortcut'
        className='pointer-events-none ms-auto hidden size-4 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center rounded-sm border border-input bg-background/80 font-mono text-[0.5625rem] leading-none font-medium text-muted-foreground group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-[shortcut]/questionnaire-choice:inline-flex'
      />
    </QuestionnairePrimitive.Choice>
  );
}

/**
 * More about a `QuestionnaireChoice`, below its text, in the muted color.
 *
 * @param props The `<span>`'s props.
 * @returns The description.
 *
 * @example
 * <QuestionnaireChoiceDescription>Crisp and sweet.</QuestionnaireChoiceDescription>
 */
export function QuestionnaireChoiceDescription({
  className,
  ...props
}: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='questionnaire-choice-description'
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * A text answer of a `QuestionnaireItem`, `@shadcn/react`'s input, which looks
 * like an `Input`. The item gives it its `name`.
 *
 * @param props The `<input>`'s props, and its `type`, `'text'` when left out.
 * @returns The input.
 *
 * @example
 * <QuestionnaireInput placeholder='Your favorite color' />
 */
export function QuestionnaireInput({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Input>): ReactNode {
  return (
    <QuestionnairePrimitive.Input
      data-slot='questionnaire-input'
      className={cn(
        'h-7 w-full min-w-0 rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm transition-[color,box-shadow,background-color] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-xs/relaxed dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The message of a `QuestionnaireItem` that fails its check, such as a
 * required question without an answer, `@shadcn/react`'s error. It shows only
 * then, with `@shadcn/react`'s message unless it has children.
 *
 * @param props The `<p>`'s props.
 * @returns The error.
 *
 * @example
 * <QuestionnaireError />
 */
export function QuestionnaireError({
  className,
  ...props
}: ComponentProps<typeof QuestionnairePrimitive.Error>): ReactNode {
  return (
    <QuestionnairePrimitive.Error
      data-slot='questionnaire-error'
      className={cn('mt-1 text-xs/relaxed text-destructive', className)}
      {...props}
    />
  );
}

/**
 * The row of a `Questionnaire`'s buttons: `QuestionnairePrevious` at its
 * start, and `QuestionnaireSkip` and `QuestionnaireNext` or
 * `QuestionnaireSubmit` at its end, each in a place of its own, so that the
 * row keeps its layout while some of them hide.
 *
 * @param props The `<div>`'s props.
 * @returns The actions.
 *
 * @example
 * <QuestionnaireActions>
 *   <QuestionnairePrevious />
 *   <QuestionnaireSkip />
 *   <QuestionnaireNext />
 *   <QuestionnaireSubmit />
 * </QuestionnaireActions>
 */
export function QuestionnaireActions({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='questionnaire-actions'
      className={cn(
        'grid min-h-7 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1.5',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of a `Questionnaire`'s buttons: `@shadcn/react`'s, apart from its
 * `render`, and the look and size of a `Button`.
 *
 * @example
 * const props: QuestionnaireActionProps = { variant: 'ghost', size: 'sm' };
 */
export interface QuestionnaireActionProps
  extends
    Omit<ComponentProps<typeof QuestionnairePrimitive.Next>, 'render'>,
    Pick<ButtonProps, 'variant' | 'size'> {}

/**
 * The button that goes back to the question before, `@shadcn/react`'s, shown
 * after the first question. It reads "Previous" unless it has children.
 *
 * @param props The button's props, outlined when its `variant` is left out.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <QuestionnairePrevious />
 */
export function QuestionnairePrevious({
  children,
  className,
  size = 'default',
  variant = 'outline',
  ...props
}: QuestionnaireActionProps): ReactNode {
  return (
    <QuestionnairePrimitive.Previous
      data-slot='questionnaire-previous'
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-1 row-start-1 justify-self-start',
        className,
      )}
      {...props}
    >
      {children ?? 'Previous'}
    </QuestionnairePrimitive.Previous>
  );
}

/**
 * The button that skips the current question, `@shadcn/react`'s, shown while
 * the question is not required. It reads "Skip" unless it has children.
 *
 * @param props The button's props, outlined when its `variant` is left out.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <QuestionnaireSkip />
 */
export function QuestionnaireSkip({
  children,
  className,
  size = 'default',
  variant = 'outline',
  ...props
}: QuestionnaireActionProps): ReactNode {
  return (
    <QuestionnairePrimitive.Skip
      data-slot='questionnaire-skip'
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-2 row-start-1 justify-self-end',
        className,
      )}
      {...props}
    >
      {children ?? 'Skip'}
    </QuestionnairePrimitive.Skip>
  );
}

/**
 * The button that checks the current question and goes on to the next,
 * `@shadcn/react`'s, shown before the last question. It reads "Next" unless it
 * has children.
 *
 * @param props The button's props, filled when its `variant` is left out.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <QuestionnaireNext />
 */
export function QuestionnaireNext({
  children,
  className,
  size = 'default',
  variant = 'default',
  ...props
}: QuestionnaireActionProps): ReactNode {
  return (
    <QuestionnairePrimitive.Next
      data-slot='questionnaire-next'
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-3 row-start-1 justify-self-end',
        className,
      )}
      {...props}
    >
      {children ?? 'Next'}
    </QuestionnairePrimitive.Next>
  );
}

/**
 * The button that checks every question and submits the questionnaire,
 * `@shadcn/react`'s, shown at the last question, in the place of
 * `QuestionnaireNext`. It reads "Submit" unless it has children.
 *
 * @param props The button's props, filled when its `variant` is left out.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <QuestionnaireSubmit>Send</QuestionnaireSubmit>
 */
export function QuestionnaireSubmit({
  children,
  className,
  size = 'default',
  variant = 'default',
  ...props
}: QuestionnaireActionProps): ReactNode {
  return (
    <QuestionnairePrimitive.Submit
      data-slot='questionnaire-submit'
      className={cn(
        buttonVariants({ size, variant }),
        'col-start-3 row-start-1 justify-self-end',
        className,
      )}
      {...props}
    >
      {children ?? 'Submit'}
    </QuestionnairePrimitive.Submit>
  );
}
