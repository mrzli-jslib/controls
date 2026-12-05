import { formatValue } from '@mrzli-jslib/inspect';
import { OTPInput, OTPInputContext } from 'input-otp';
import { Minus } from 'lucide-react';
import { type ComponentProps, type ReactNode, use } from 'react';

import { cn } from '../cn';
import { InputOTPInsideContext } from './input-otp-context';

// Adapted from shadcn's input OTP (base-mira), fetched 2026-12-05, on
// input-otp, whose OTPInputContext its docs name for composing the slots. It
// takes no cn-input-otp, the shadcn CLI's style hook. A slot's outer corners
// and the border at the start of the first slot go through variables that
// first: and last: set and plain classes read, so that a caller's class
// replaces them, where shadcn's first: and last: classes win over it. A slot
// throws for an index that names no slot, where shadcn's shows an empty one.
// The separator merges a caller's className with its own, which shadcn's
// replaces, and its icon is Lucide's Minus, which shadcn's registry names
// MinusIcon in its icon placeholder.

/**
 * The props of `InputOTP`: input-otp's, which are the hidden `<input>`'s with
 * the number of slots, `maxLength`, a `value` and `onChange` that take the
 * code as a string, and either the slots as children or a `render` function.
 *
 * @example
 * const props: InputOTPProps = { maxLength: 4, children: undefined };
 */
export type InputOTPProps = ComponentProps<typeof OTPInput>;

/**
 * A field for a one-time code, input-otp's: one hidden `<input>` that takes
 * the code, under `InputOTPSlot`s that show its characters, each in a box.
 * The browser's autofill, pasting and the keyboard work as in any text field,
 * and a `<label>` names it. Its `className` goes to the hidden input, and
 * `containerClassName` to the box around the slots, which dims while it is
 * disabled.
 *
 * @param props input-otp's props, such as `maxLength`, `value`, `onChange`,
 * `pattern` and `disabled`.
 * @returns The field.
 *
 * @example
 * <InputOTP maxLength={4} pattern={REGEXP_ONLY_DIGITS} aria-label='Code'>
 *   <InputOTPGroup>
 *     <InputOTPSlot index={0} />
 *     <InputOTPSlot index={1} />
 *   </InputOTPGroup>
 *   <InputOTPSeparator />
 *   <InputOTPGroup>
 *     <InputOTPSlot index={2} />
 *     <InputOTPSlot index={3} />
 *   </InputOTPGroup>
 * </InputOTP>
 */
export function InputOTP({ className, containerClassName, ...props }: InputOTPProps): ReactNode {
  return (
    <InputOTPInsideContext value>
      <OTPInput
        data-slot='input-otp'
        containerClassName={cn('flex items-center has-disabled:opacity-50', containerClassName)}
        spellCheck={false}
        className={cn('disabled:cursor-not-allowed', className)}
        {...props}
      />
    </InputOTPInsideContext>
  );
}

/**
 * A row of `InputOTPSlot`s whose boxes join, sharing their borders. It shows
 * an invalid ring while one of its slots has `aria-invalid`.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <InputOTPGroup>
 *   <InputOTPSlot index={0} />
 *   <InputOTPSlot index={1} />
 * </InputOTPGroup>
 */
export function InputOTPGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='input-otp-group'
      className={cn(
        'flex items-center rounded-md has-aria-invalid:border-destructive has-aria-invalid:ring-2 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `InputOTPSlot`: a `<div>`'s, and which character it shows.
 *
 * @example
 * const props: InputOTPSlotProps = { index: 0 };
 */
export interface InputOTPSlotProps extends ComponentProps<'div'> {
  /** The index of the code's character that it shows, from 0. */
  readonly index: number;
}

// A slot's outer corners and the border at the start of the first slot, set
// through variables that first: and last: change, since a first: or last:
// class would win over a caller's class.
const SLOT_PLACE_CLASSES =
  '[--input-otp-slot-start-radius:0px] [--input-otp-slot-end-radius:0px] [--input-otp-slot-start-border:0px] first:[--input-otp-slot-start-border:1px] first:[--input-otp-slot-start-radius:var(--radius-md)] last:[--input-otp-slot-end-radius:var(--radius-md)] rounded-l-(--input-otp-slot-start-radius) rounded-r-(--input-otp-slot-end-radius) border-l-(length:--input-otp-slot-start-border)';

/**
 * A box of an `InputOTP` that shows one character of the code, as tall as an
 * `Input`. It shows a ring while the field's caret is at it, and a blinking
 * caret while it is the next character to type. It must be inside an
 * `InputOTP`.
 *
 * @param props The `<div>`'s props, and the character's `index`.
 * @returns The slot.
 * @throws {Error} When it is not inside an `InputOTP`, or `index` is not an
 * integer from 0 to one less than the field's `maxLength`.
 *
 * @example
 * <InputOTPSlot index={0} />
 */
export function InputOTPSlot({ index, className, ...props }: InputOTPSlotProps): ReactNode {
  if (!use(InputOTPInsideContext)) {
    throw new Error('InputOTPSlot must be used within an InputOTP');
  }
  const { slots } = use(OTPInputContext);
  const slot = Number.isInteger(index) ? slots[index] : undefined;
  if (slot === undefined) {
    throw new Error(
      `'index' must be an integer from 0 to ${slots.length - 1}, got ${formatValue(index)}`,
    );
  }
  return (
    <div
      data-slot='input-otp-slot'
      data-active={slot.isActive}
      className={cn(
        'relative flex size-7 items-center justify-center border-y border-r border-input bg-input/20 text-xs/relaxed transition-all outline-none aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-2 data-[active=true]:ring-ring/30 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:bg-input/30 dark:data-[active=true]:aria-invalid:ring-destructive/40',
        SLOT_PLACE_CLASSES,
        className,
      )}
      {...props}
    >
      {slot.char}
      {slot.hasFakeCaret ? (
        <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
          <div className='h-4 w-px animate-caret-blink bg-foreground duration-1000' />
        </div>
      ) : undefined}
    </div>
  );
}

/**
 * A dash between two `InputOTPGroup`s.
 *
 * @param props The `<div>`'s props.
 * @returns The separator.
 *
 * @example
 * <InputOTPSeparator />
 */
export function InputOTPSeparator({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      // A divider between the groups of slots, which no tag gives inside a
      // row: an <hr> is a horizontal rule that holds no icon.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='separator'
      data-slot='input-otp-separator'
      className={cn('flex items-center', className)}
      {...props}
    >
      <Minus className='size-4' />
    </div>
  );
}
