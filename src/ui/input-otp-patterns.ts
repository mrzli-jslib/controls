import {
  REGEXP_ONLY_CHARS as ONLY_CHARS,
  REGEXP_ONLY_DIGITS as ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS as ONLY_DIGITS_AND_CHARS,
} from 'input-otp';

// input-otp's patterns for an InputOTP's pattern prop, so that an app takes
// them from the library, which depends on input-otp, rather than from a
// package it doesn't install itself.

/**
 * A pattern for an `InputOTP` that takes only digits, input-otp's.
 *
 * @example
 * <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS}>...</InputOTP>
 */
export const REGEXP_ONLY_DIGITS: string = ONLY_DIGITS;

/**
 * A pattern for an `InputOTP` that takes only the Latin letters `a` to `z`
 * and `A` to `Z`, input-otp's.
 *
 * @example
 * <InputOTP maxLength={6} pattern={REGEXP_ONLY_CHARS}>...</InputOTP>
 */
export const REGEXP_ONLY_CHARS: string = ONLY_CHARS;

/**
 * A pattern for an `InputOTP` that takes only digits and the Latin letters
 * `a` to `z` and `A` to `Z`, input-otp's.
 *
 * @example
 * <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS}>...</InputOTP>
 */
export const REGEXP_ONLY_DIGITS_AND_CHARS: string = ONLY_DIGITS_AND_CHARS;
