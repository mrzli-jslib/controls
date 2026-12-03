import { describe, expect, it } from 'vitest';

import { commandItemText, filterCommandItems } from '../../../src/ui/command-filter';

// Matches an item, a string, when it contains the text, whatever its case.
function containsText(item: unknown, query: string): boolean {
  return String(item).toLowerCase().includes(query.toLowerCase());
}

const GROUPS = [
  { label: 'Stocks', items: ['AAPL', 'AMZN', 'MSFT'] },
  { label: 'Pages', items: ['Settings'] },
] as const;

describe('command-filter', () => {
  describe('filterCommandItems()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: {
          readonly items: readonly unknown[];
          readonly query: string;
        };
        readonly expected: readonly unknown[];
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'keeps the items that match',
          input: { items: ['AAPL', 'MSFT', 'NVDA'], query: 'a' },
          expected: ['AAPL', 'NVDA'],
        },
        {
          description: 'keeps nothing when no item matches',
          input: { items: ['AAPL', 'MSFT'], query: 'zzz' },
          expected: [],
        },
        {
          description: 'keeps every item while the text is empty',
          input: { items: ['AAPL', 'MSFT'], query: '' },
          expected: ['AAPL', 'MSFT'],
        },
        {
          description: 'keeps every item while the text is only spaces',
          input: { items: ['AAPL', 'MSFT'], query: '  ' },
          expected: ['AAPL', 'MSFT'],
        },
        {
          description: 'matches the text without the spaces at its ends',
          input: { items: ['AAPL', 'MSFT'], query: ' ms ' },
          expected: ['MSFT'],
        },
        {
          description: 'keeps an empty list empty',
          input: { items: [], query: 'a' },
          expected: [],
        },
        {
          description: 'keeps each group with only its items that match',
          input: { items: GROUPS, query: 'a' },
          expected: [{ label: 'Stocks', items: ['AAPL', 'AMZN'] }],
        },
        {
          description: 'drops the groups where no item matches',
          input: { items: GROUPS, query: 'set' },
          expected: [{ label: 'Pages', items: ['Settings'] }],
        },
        {
          description: 'keeps every group with items while the text is empty',
          input: { items: GROUPS, query: '' },
          expected: GROUPS,
        },
        {
          description: 'drops a group without items while the text is empty',
          input: { items: [{ label: 'Stocks', items: [] }, ...GROUPS.slice(1)], query: '' },
          expected: GROUPS.slice(1),
        },
      ];
      for (const { description, input, expected } of EXAMPLES) {
        it(description, () => {
          const actual = filterCommandItems(input.items, input.query, containsText);
          expect(actual).toEqual(expected);
        });
      }

      it('copies a group it keeps, and leaves the given one as it is', () => {
        const actual = filterCommandItems(GROUPS, 'msft', containsText);
        expect(actual).toEqual([{ label: 'Stocks', items: ['MSFT'] }]);
        expect(actual[0]).not.toBe(GROUPS[0]);
        expect(GROUPS[0].items).toEqual(['AAPL', 'AMZN', 'MSFT']);
      });
    });

    describe('throws', () => {
      it('rejects items that are not an array', () => {
        const call = () => {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          filterCommandItems('AAPL' as unknown as readonly unknown[], 'a', containsText);
        };
        const message = `'items' must be an array, got "AAPL"`;
        expect(call).toThrow(new Error(message));
      });
    });
  });

  describe('commandItemText()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: unknown;
        readonly expected: string;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'gives a string item itself', input: 'AAPL', expected: 'AAPL' },
        {
          description: 'gives the label of a { value, label } item',
          input: { value: 'aapl', label: 'AAPL' },
          expected: 'AAPL',
        },
        {
          description: 'gives the label of an item with more fields',
          input: { id: 1, label: 'AAPL', price: 200 },
          expected: 'AAPL',
        },
      ];
      for (const { description, input, expected } of EXAMPLES) {
        it(description, () => {
          const actual = commandItemText(input);
          expect(actual).toBe(expected);
        });
      }
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly input: unknown;
        readonly got: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        { description: 'rejects a number', input: 5, got: '5' },
        {
          description: 'rejects an object without a label',
          input: { value: 'aapl' },
          got: '{"value":"aapl"}',
        },
        {
          description: 'rejects an object whose label is not a string',
          input: { value: 'aapl', label: 5 },
          got: '{"value":"aapl","label":5}',
        },
      ];
      for (const { description, input, got } of INVALID_EXAMPLES) {
        it(description, () => {
          const call = () => {
            commandItemText(input);
          };
          const message = `'items' must be strings or objects with a string 'label' when 'itemToStringValue' is left out, got ${got}`;
          expect(call).toThrow(new Error(message));
        });
      }
    });
  });
});
