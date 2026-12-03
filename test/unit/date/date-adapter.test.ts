import { Temporal } from '@js-temporal/polyfill';
import { describe, expect, it } from 'vitest';

import { dateOfDay, dayOfDate } from '../../../src/date/date-adapter';

describe('date-adapter', () => {
  interface Example {
    readonly description: string;
    readonly input: string;
  }
  const EXAMPLES: readonly Example[] = [
    { description: 'a day', input: '2017-06-09' },
    { description: 'a leap day', input: '2024-02-29' },
    { description: 'the last day of a year', input: '1999-12-31' },
    { description: 'the first day of a year', input: '2026-01-01' },
    { description: 'a day of a year before 100', input: '0050-03-01' },
  ];

  describe('dateOfDay()', () => {
    for (const { description, input } of EXAMPLES) {
      it(`gives ${description} at its local midnight`, () => {
        const day = Temporal.PlainDate.from(input);
        const actual = dateOfDay(day);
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
    for (const { description, input } of EXAMPLES) {
      it(`gives back ${description} from its Date`, () => {
        const day = Temporal.PlainDate.from(input);
        const actual = dayOfDate(dateOfDay(day));
        expect(actual.toString()).toBe(input);
      });
    }

    it('gives the local day of a Date that is not at midnight', () => {
      const date = new Date(2024, 1, 29, 23, 59);
      const actual = dayOfDate(date);
      expect(actual.toString()).toBe('2024-02-29');
    });
  });
});
