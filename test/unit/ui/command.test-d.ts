import { describe, expectTypeOf, it } from 'vitest';

import type { CommandGroupedProps, CommandProps } from '../../../src/ui/command';

interface Item {
  readonly value: string;
  readonly label: string;
}

interface Group {
  readonly label: string;
  readonly items: readonly Item[];
}

describe('command', () => {
  describe('CommandProps', () => {
    it('leaves out limit', () => {
      type Actual = CommandProps<string>;
      expectTypeOf<Actual>().not.toHaveProperty('limit');
    });

    it('takes a locale', () => {
      type Actual = CommandProps<string>;
      expectTypeOf<Actual>().toHaveProperty('locale');
    });
  });

  describe('CommandGroupedProps', () => {
    it('leaves out limit', () => {
      type Actual = CommandGroupedProps<Group>;
      expectTypeOf<Actual>().not.toHaveProperty('limit');
    });

    it('takes a locale', () => {
      type Actual = CommandGroupedProps<Group>;
      expectTypeOf<Actual>().toHaveProperty('locale');
    });

    it('gives its callbacks the items of a group', () => {
      type Actual = Parameters<NonNullable<CommandGroupedProps<Group>['itemToStringValue']>>[0];
      expectTypeOf<Actual>().toEqualTypeOf<Item>();
    });
  });
});
