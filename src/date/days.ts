import { Temporal } from '@js-temporal/polyfill';
import { formatValue } from '@mrzli-jslib/inspect';

// A day typed as YYYY-MM-DD, its year with four digits.
const DAY_TEXT = /^\d{4}-\d{2}-\d{2}$/u;
// What a day must be. The messages name the polyfill, since a PlainDate of
// another copy of it, or of the platform's Temporal, fails the check too, and
// prints like a string.
const DAY_REQUIREMENT = 'a Temporal.PlainDate of @js-temporal/polyfill';

/**
 * Reads a day typed as `YYYY-MM-DD`, such as `2024-02-29`, with exactly four
 * digits for the year and two each for the month and the day.
 *
 * @param text The text to read, as typed: it is not trimmed.
 * @returns The day, or `undefined` for any other text, such as `2024-2-9`, or
 * for a day that does not exist, such as `2023-02-29`.
 * @throws {Error} When `text` is not a string.
 *
 * @example
 * parseDayOrUndefined('2024-02-29')?.toString(); // '2024-02-29'
 * parseDayOrUndefined('2023-02-29'); // undefined
 */
export function parseDayOrUndefined(text: string): Temporal.PlainDate | undefined {
  if (typeof text !== 'string') {
    throw new Error(`'text' must be a string, got ${formatValue(text)}`);
  }
  if (!DAY_TEXT.test(text)) {
    return undefined;
  }
  try {
    return Temporal.PlainDate.from(text, { overflow: 'reject' });
  } catch {
    return undefined;
  }
}

/**
 * Brings a day within a range of days.
 *
 * @param day The day.
 * @param min The first day of the range.
 * @param max The last day of the range, `min` or later.
 * @returns `min` for a day before it, `max` for a day after it, or else the
 * day.
 * @throws {Error} When `day`, `min` or `max` is not a `Temporal.PlainDate`,
 * or `max` is before `min`.
 *
 * @example
 * const min = Temporal.PlainDate.from('2024-01-01');
 * const max = Temporal.PlainDate.from('2024-12-31');
 * clampDay(Temporal.PlainDate.from('2025-03-01'), min, max).toString(); // '2024-12-31'
 */
export function clampDay(
  day: Temporal.PlainDate,
  min: Temporal.PlainDate,
  max: Temporal.PlainDate,
): Temporal.PlainDate {
  checkDay(day, 'day');
  checkDayRange(min, max);
  if (Temporal.PlainDate.compare(day, min) < 0) {
    return min;
  }
  if (Temporal.PlainDate.compare(day, max) > 0) {
    return max;
  }
  return day;
}

/**
 * Checks that two days are a range: each a `Temporal.PlainDate`, and `max`
 * not before `min`.
 *
 * @param min The first day of the range.
 * @param max The last day of the range.
 * @throws {Error} When they are not a range.
 */
export function checkDayRange(min: Temporal.PlainDate, max: Temporal.PlainDate): void {
  checkDay(min, 'min');
  checkDay(max, 'max');
  if (Temporal.PlainDate.compare(min, max) > 0) {
    throw new Error(`'max' must be 'min' (${min.toString()}) or later, got ${max.toString()}`);
  }
}

/**
 * Checks that a value is a day or `undefined`.
 *
 * @param value The value to check.
 * @param name The name of the value, used in the error message.
 * @throws {Error} When `value` is neither a `Temporal.PlainDate` nor
 * `undefined`.
 */
export function checkOptionalDay(value: Temporal.PlainDate | undefined, name: string): void {
  if (value !== undefined && !(value instanceof Temporal.PlainDate)) {
    throw new Error(`'${name}' must be ${DAY_REQUIREMENT} or undefined, got ${formatValue(value)}`);
  }
}

function checkDay(value: Temporal.PlainDate, name: string): void {
  if (!(value instanceof Temporal.PlainDate)) {
    throw new Error(`'${name}' must be ${DAY_REQUIREMENT}, got ${formatValue(value)}`);
  }
}
