import { describe, expect, it } from 'vitest';

import type { CommandItemList, CommandItemMatch } from '../../../src/ui/command-filter';
import {
  checkCommandItems,
  checkCommandItemTexts,
  checkCommandText,
  commandItemText,
  filterCommandItems,
} from '../../../src/ui/command-filter';

// Matches an item, a string, when it contains the text, whatever its case.
function containsText(item: unknown, query: string): boolean {
  return String(item).toLowerCase().includes(query.toLowerCase());
}

// Matches no item, for the cases where the items must show without a match.
function matchesNothing(): boolean {
  return false;
}

const GROUPS = [
  { label: 'Fruits', items: ['Apple', 'Apricot', 'Cherry'] },
  { label: 'Pages', items: ['Settings'] },
] as const;

function flat(items: readonly unknown[]): CommandItemList {
  return { kind: 'flat', items };
}

interface LabeledGroup {
  readonly label: string;
  readonly items: readonly unknown[];
}

function grouped(groups: readonly LabeledGroup[]): CommandItemList {
  return { kind: 'grouped', groups };
}

const TEXT_MESSAGE = `'items' must be strings or objects with a string 'label' when 'itemToStringValue' is left out`;

describe('command-filter', () => {
  describe('filterCommandItems()', () => {
    interface Example {
      readonly description: string;
      readonly input: {
        readonly list: CommandItemList;
        readonly query: string;
        readonly matches: CommandItemMatch;
      };
      readonly expected: readonly unknown[];
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'keeps the items that match',
        input: { list: flat(['Apple', 'Cherry', 'Banana']), query: 'a', matches: containsText },
        expected: ['Apple', 'Banana'],
      },
      {
        description: 'keeps nothing when no item matches',
        input: { list: flat(['Apple', 'Cherry']), query: 'zzz', matches: containsText },
        expected: [],
      },
      {
        description: 'keeps every item while the text is empty',
        input: { list: flat(['Apple', 'Cherry']), query: '', matches: matchesNothing },
        expected: ['Apple', 'Cherry'],
      },
      {
        description: 'keeps every item while the text is only spaces',
        input: { list: flat(['Apple', 'Cherry']), query: '  ', matches: matchesNothing },
        expected: ['Apple', 'Cherry'],
      },
      {
        description: 'matches the text without the spaces at its ends',
        input: { list: flat(['Apple', 'Cherry']), query: ' ch ', matches: containsText },
        expected: ['Cherry'],
      },
      {
        description: 'keeps an empty list empty',
        input: { list: flat([]), query: 'a', matches: containsText },
        expected: [],
      },
      {
        description: 'keeps each group with only its items that match',
        input: { list: grouped(GROUPS), query: 'a', matches: containsText },
        expected: [{ label: 'Fruits', items: ['Apple', 'Apricot'] }],
      },
      {
        description: 'drops the groups where no item matches',
        input: { list: grouped(GROUPS), query: 'set', matches: containsText },
        expected: [{ label: 'Pages', items: ['Settings'] }],
      },
      {
        description: 'keeps every group with items while the text is empty',
        input: { list: grouped(GROUPS), query: '', matches: matchesNothing },
        expected: GROUPS,
      },
      {
        description: 'drops a group without items while the text is empty',
        input: {
          list: grouped([{ label: 'Fruits', items: [] }, ...GROUPS.slice(1)]),
          query: '',
          matches: matchesNothing,
        },
        expected: GROUPS.slice(1),
      },
    ];
    for (const { description, input, expected } of EXAMPLES) {
      it(description, () => {
        const actual = filterCommandItems(input.list, input.query, input.matches);
        expect(actual).toEqual(expected);
      });
    }

    it('copies a group it keeps, and leaves the given one as it is', () => {
      const actual = filterCommandItems(grouped(GROUPS), 'cherry', containsText);
      expect(actual).toEqual([{ label: 'Fruits', items: ['Cherry'] }]);
      expect(actual[0]).not.toBe(GROUPS[0]);
      expect(GROUPS[0].items).toEqual(['Apple', 'Apricot', 'Cherry']);
    });
  });

  describe('checkCommandItems()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: readonly unknown[];
        readonly expected: CommandItemList;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'gives a flat list of items',
          input: ['Apple', 'Cherry'],
          expected: flat(['Apple', 'Cherry']),
        },
        { description: 'gives a list of groups', input: GROUPS, expected: grouped(GROUPS) },
        { description: 'gives an empty list as a flat one', input: [], expected: flat([]) },
      ];
      for (const { description, input, expected } of EXAMPLES) {
        it(description, () => {
          const actual = checkCommandItems(input);
          expect(actual).toEqual(expected);
        });
      }
    });

    describe('throws', () => {
      it('rejects items that are not an array', () => {
        const call = () => {
          checkCommandItems('Apple');
        };
        const message = `'items' must be an array, got "Apple"`;
        expect(call).toThrow(new Error(message));
      });

      it('rejects a list of both groups and other entries', () => {
        const call = () => {
          checkCommandItems([{ label: 'Fruits', items: ['Apple'] }, 'Cherry']);
        };
        const message = `'items' must be all items or all groups with an 'items' array, got [{"label":"Fruits","items":["Apple"]},"Cherry"]`;
        expect(call).toThrow(new Error(message));
      });
    });
  });

  describe('checkCommandItemTexts()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: CommandItemList;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'accepts strings', input: flat(['Apple', 'Cherry']) },
        {
          description: 'accepts objects with a label',
          input: flat([{ value: 'apple', label: 'Apple' }]),
        },
        { description: 'accepts groups whose items have a text', input: grouped(GROUPS) },
      ];
      for (const { description, input } of EXAMPLES) {
        it(description, () => {
          const call = () => {
            checkCommandItemTexts(input);
          };
          expect(call).not.toThrow();
        });
      }
    });

    describe('throws', () => {
      it('rejects an item without a text', () => {
        const call = () => {
          checkCommandItemTexts(flat(['Apple', { id: 1 }]));
        };
        expect(call).toThrow(new Error(`${TEXT_MESSAGE}, got {"id":1}`));
      });

      it('rejects an item of a group without a text', () => {
        const call = () => {
          checkCommandItemTexts(grouped([{ label: 'Fruits', items: ['Apple', 5] }]));
        };
        expect(call).toThrow(new Error(`${TEXT_MESSAGE}, got 5`));
      });
    });
  });

  describe('checkCommandText()', () => {
    describe('valid', () => {
      interface Example {
        readonly description: string;
        readonly input: string | undefined;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'accepts a text', input: 'ch' },
        { description: 'accepts an empty text', input: '' },
        { description: 'accepts undefined', input: undefined },
      ];
      for (const { description, input } of EXAMPLES) {
        it(description, () => {
          const actual = checkCommandText(input, 'value');
          expect(actual).toBe(input);
        });
      }
    });

    describe('throws', () => {
      it('rejects a value that is not a string', () => {
        const call = () => {
          checkCommandText(5, 'defaultValue');
        };
        const message = `'defaultValue' must be a string, got 5`;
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
        { description: 'gives a string item itself', input: 'Apple', expected: 'Apple' },
        {
          description: 'gives the label of a { value, label } item',
          input: { value: 'apple', label: 'Apple' },
          expected: 'Apple',
        },
        {
          description: 'gives the label of an item with more fields',
          input: { id: 1, label: 'Apple', weight: 200 },
          expected: 'Apple',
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
          input: { value: 'apple' },
          got: '{"value":"apple"}',
        },
        {
          description: 'rejects an object whose label is not a string',
          input: { value: 'apple', label: 5 },
          got: '{"value":"apple","label":5}',
        },
      ];
      for (const { description, input, got } of INVALID_EXAMPLES) {
        it(description, () => {
          const call = () => {
            commandItemText(input);
          };
          expect(call).toThrow(new Error(`${TEXT_MESSAGE}, got ${got}`));
        });
      }
    });
  });
});
