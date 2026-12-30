import { Temporal } from '@js-temporal/polyfill';
import { describe, expect, it } from 'vitest';

import {
  checkDayRange,
  checkOptionalDay,
  clampDay,
  parseDayOrUndefined,
} from '../../../src/date/days';

describe('days', () => {
  describe('parseDayOrUndefined()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: string;
        readonly expected: string;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'a day', input: '2017-06-09', expected: '2017-06-09' },
        { description: 'a leap day', input: '2024-02-29', expected: '2024-02-29' },
        { description: 'a day of a year before 100', input: '0050-03-01', expected: '0050-03-01' },
      ];
      for (const { description, input, expected } of EXAMPLES) {
        it(description, () => {
          const actual = parseDayOrUndefined(input);
          expect(actual?.toString()).toBe(expected);
        });
      }
    });

    describe('invalid', () => {
      interface InvalidExample {
        readonly description: string;
        readonly input: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        { description: 'a day that does not exist', input: '2023-02-29' },
        { description: 'a month that does not exist', input: '2024-13-01' },
        { description: 'a month and day without leading zeros', input: '2017-6-9' },
        { description: 'a day without hyphens', input: '20170609' },
        { description: 'a day with spaces around it', input: ' 2017-06-09 ' },
        { description: 'a day with a time', input: '2017-06-09T10:00' },
        { description: 'empty text', input: '' },
      ];
      for (const { description, input } of INVALID_EXAMPLES) {
        it(description, () => {
          const actual = parseDayOrUndefined(input);
          expect(actual).toBeUndefined();
        });
      }
    });

    describe('throws', () => {
      it('rejects a value that is not a string', () => {
        const call = () => {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          parseDayOrUndefined(20_170_609 as unknown as string);
        };
        expect(call).toThrow(new Error(`'text' must be a string, got 20170609`));
      });
    });
  });

  describe('clampDay()', () => {
    const min = Temporal.PlainDate.from('2020-01-02');
    const max = Temporal.PlainDate.from('2020-12-31');

    describe('valid', () => {
      it('keeps a day within the range', () => {
        const actual = clampDay(Temporal.PlainDate.from('2020-06-01'), min, max);
        expect(actual.toString()).toBe('2020-06-01');
      });

      it('keeps the range bounds', () => {
        expect(clampDay(Temporal.PlainDate.from('2020-01-02'), min, max).toString()).toBe(
          '2020-01-02',
        );
        expect(clampDay(Temporal.PlainDate.from('2020-12-31'), min, max).toString()).toBe(
          '2020-12-31',
        );
      });

      it('gives the first day for a day before the range', () => {
        const actual = clampDay(Temporal.PlainDate.from('2019-06-01'), min, max);
        expect(actual).toBe(min);
      });

      it('gives the last day for a day after the range', () => {
        const actual = clampDay(Temporal.PlainDate.from('2021-06-01'), min, max);
        expect(actual).toBe(max);
      });

      it('takes a range of one day', () => {
        const actual = clampDay(Temporal.PlainDate.from('2021-06-01'), min, min);
        expect(actual).toBe(min);
      });
    });

    describe('throws', () => {
      it('rejects a day that is not a PlainDate', () => {
        const call = () => {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          clampDay('2020-06-01' as unknown as Temporal.PlainDate, min, max);
        };
        expect(call).toThrow(
          new Error(
            `'day' must be a Temporal.PlainDate of @js-temporal/polyfill, got "2020-06-01"`,
          ),
        );
      });

      it('rejects a range whose last day is before its first', () => {
        const call = () => {
          clampDay(Temporal.PlainDate.from('2020-06-01'), max, min);
        };
        expect(call).toThrow(
          new Error(`'max' must be 'min' (2020-12-31) or later, got 2020-01-02`),
        );
      });
    });
  });

  describe('checkDayRange()', () => {
    it('takes a range', () => {
      const call = () => {
        checkDayRange(Temporal.PlainDate.from('2020-01-02'), Temporal.PlainDate.from('2020-01-03'));
      };
      expect(call).not.toThrow();
    });

    it('rejects a first day that is not a PlainDate', () => {
      const call = () => {
        checkDayRange(
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          undefined as unknown as Temporal.PlainDate,
          Temporal.PlainDate.from('2020-01-03'),
        );
      };
      expect(call).toThrow(
        new Error(`'min' must be a Temporal.PlainDate of @js-temporal/polyfill, got undefined`),
      );
    });

    it('rejects a last day that is not a PlainDate', () => {
      const call = () => {
        checkDayRange(
          Temporal.PlainDate.from('2020-01-02'),
          // A Date is a likely wrong value, which the check must reject.
          // oxlint-disable-next-line no-restricted-globals, typescript/no-unsafe-type-assertion
          new Date(0) as unknown as Temporal.PlainDate,
        );
      };
      expect(call).toThrow(
        new Error(
          `'max' must be a Temporal.PlainDate of @js-temporal/polyfill, got "1970-01-01T00:00:00.000Z"`,
        ),
      );
    });
  });

  describe('checkOptionalDay()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: Temporal.PlainDate | undefined;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'takes a day', input: Temporal.PlainDate.from('2020-01-02') },
        { description: 'takes undefined', input: undefined },
      ];
      for (const { description, input } of EXAMPLES) {
        it(description, () => {
          const call = () => {
            checkOptionalDay(input, 'value');
          };
          expect(call).not.toThrow();
        });
      }
    });

    describe('throws', () => {
      it('rejects a value that is neither', () => {
        const call = () => {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          checkOptionalDay('2020-01-02' as unknown as Temporal.PlainDate, 'value');
        };
        expect(call).toThrow(
          new Error(
            `'value' must be a Temporal.PlainDate of @js-temporal/polyfill or undefined, got "2020-01-02"`,
          ),
        );
      });
    });
  });
});
