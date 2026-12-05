import { describe, expect, it } from 'vitest';

import {
  type ChartConfig,
  chartColorVariables,
  chartConfigEntry,
  chartConfigEntryOf,
  checkChartConfig,
} from '../../../src/ui/chart-config';

const CONFIG: ChartConfig = {
  apples: { label: 'Apples', color: 'var(--chart-1)' },
  pears: { label: 'Pears' },
  monday: { label: 'Monday', color: 'red' },
};

describe('chart-config', () => {
  describe('checkChartConfig()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: unknown;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'an empty config', input: {} },
        { description: 'entries with and without colors', input: CONFIG },
        { description: 'a key with spaces and no color', input: { 'red apples': { label: 'x' } } },
        { description: 'a key with digits, _ and -', input: { 'a_1-b': { color: 'red' } } },
      ];
      for (const { description, input } of EXAMPLES) {
        it(description, () => {
          const call = () => {
            checkChartConfig(input);
          };
          expect(call).not.toThrow();
        });
      }
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly input: unknown;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'undefined',
          input: undefined,
          message: `'config' must be an object, got undefined`,
        },
        { description: 'an array', input: [], message: `'config' must be an object, got []` },
        {
          description: 'an entry that is not an object',
          input: { apples: 'red' },
          message: `'config.apples' must be an object, got "red"`,
        },
        {
          description: 'a color that is not a string',
          input: { apples: { color: 1 } },
          message: `'config.apples.color' must be a string, got 1`,
        },
        {
          description: 'a key with a space and a color',
          input: { 'red apples': { color: 'red' } },
          message: `'config' must have keys of letters, digits, '_' and '-' where it has a color, got "red apples"`,
        },
      ];
      for (const { description, input, message } of INVALID_EXAMPLES) {
        it(description, () => {
          const call = () => {
            checkChartConfig(input);
          };
          expect(call).toThrow(new Error(message));
        });
      }
    });
  });

  describe('chartColorVariables()', () => {
    it('sets a variable for each entry with a color', () => {
      const actual = chartColorVariables(CONFIG);
      expect(actual).toEqual({ '--color-apples': 'var(--chart-1)', '--color-monday': 'red' });
    });
  });

  describe('chartConfigEntryOf()', () => {
    interface Example {
      readonly description: string;
      readonly item: unknown;
      readonly key: string;
      readonly expected: string | undefined;
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'takes the entry of the key',
        item: { dataKey: 'apples' },
        key: 'apples',
        expected: 'Apples',
      },
      {
        description: 'takes the entry that the item’s text at the key names',
        item: { name: 'pears' },
        key: 'name',
        expected: 'Pears',
      },
      {
        description: 'takes the entry that the data row’s text at the key names',
        item: { payload: { day: 'monday' } },
        key: 'day',
        expected: 'Monday',
      },
      {
        description: 'falls back to the key when the named entry is missing',
        item: { apples: 'plums' },
        key: 'apples',
        expected: 'Apples',
      },
      {
        description: 'finds none for a key that only the prototype has',
        item: {},
        key: 'toString',
        expected: undefined,
      },
      {
        description: 'finds none for an item that is not an object',
        item: 1,
        key: 'x',
        expected: undefined,
      },
    ];
    for (const { description, item, key, expected } of EXAMPLES) {
      it(description, () => {
        const actual = chartConfigEntryOf(CONFIG, item, key);
        expect(actual?.label).toBe(expected);
      });
    }
  });

  describe('chartConfigEntry()', () => {
    it('takes an entry of the config’s own', () => {
      expect(chartConfigEntry(CONFIG, 'pears')?.label).toBe('Pears');
    });

    it('finds none for a key that only the prototype has', () => {
      expect(chartConfigEntry(CONFIG, 'constructor')).toBeUndefined();
    });
  });
});
