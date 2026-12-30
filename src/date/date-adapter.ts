// react-day-picker takes and gives its days only as Dates, so this file, which
// converts them, uses Date.
/* oxlint-disable no-restricted-globals, typescript/no-restricted-types */

import { Temporal } from '@js-temporal/polyfill';

// The calendar's days are react-day-picker's Dates at the local midnight, and
// the date field's are Temporal's PlainDates, so the field converts at the
// calendar's edge.

/**
 * The day as a `Date` at its local midnight, as react-day-picker takes days.
 *
 * @param day The day.
 * @returns The `Date`.
 */
export function dateOfDay(day: Temporal.PlainDate): Date {
  // setFullYear takes any year, where the Date constructor reads a year from
  // 0 to 99 as one in the 1900s. The Date is local, and only leaves the
  // function once it is set.
  const date = new Date(0);
  date.setFullYear(day.year, day.month - 1, day.day);
  date.setHours(0, 0, 0, 0);
  return date;
}

/**
 * The local day of a `Date`, as react-day-picker gives days.
 *
 * @param date The `Date`.
 * @returns The day.
 */
export function dayOfDate(date: Date): Temporal.PlainDate {
  return Temporal.PlainDate.from({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  });
}
