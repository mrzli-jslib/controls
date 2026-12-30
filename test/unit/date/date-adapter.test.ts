import { Temporal } from '@js-temporal/polyfill';
import { describe, expect, it } from 'vitest';

import { dateOfDay, dayOfDate } from '../../../src/date/date-adapter';

describe('date-adapter', () => {
  interface DayExample {
    readonly description: string;
    readonly input: string;
  }
  const DAY_EXAMPLES: readonly DayExample[] = [
    { description: 'a day', input: '2017-06-09' },
    { description: 'a leap day', input: '2024-02-29' },
    { description: 'the last day of a year', input: '1999-12-31' },
    { description: 'the first day of a year', input: '2026-01-01' },
    { description: 'a day of a year before 100', input: '0050-03-01' },
  ];

  describe('dateOfDay()', () => {
    for (const { description, input } of DAY_EXAMPLES) {
      it(description, () => {
        const day = Temporal.PlainDate.from(input);
        const actual = dateOfDay(day);
        // The day at its local midnight.
        expect([
          actual.getFullYear(),
          actual.getMonth() + 1,
          actual.getDate(),
          actual.getHours(),
          actual.getMinutes(),
          actual.getSeconds(),
          actual.getMilliseconds(),
        ]).toEqual([day.year, day.month, day.day, 0, 0, 0, 0]);
      });
    }
  });

  describe('dayOfDate()', () => {
    for (const { description, input } of DAY_EXAMPLES) {
      it(description, () => {
        const actual = dayOfDate(dateOfDay(Temporal.PlainDate.from(input)));
        expect(actual.toString()).toBe(input);
      });
    }

    it('gives the local day of a Date that is not at midnight', () => {
      // react-day-picker gives its days only as Dates.
      // oxlint-disable-next-line no-restricted-globals
      const actual = dayOfDate(new Date(2024, 1, 29, 23, 59));
      expect(actual.toString()).toBe('2024-02-29');
    });
  });
});
