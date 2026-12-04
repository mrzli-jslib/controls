import { describe, expect, it } from 'vitest';

import {
  TABS_LIST_VARIANTS,
  TABS_ORIENTATIONS,
  type TabsListVariant,
  type TabsOrientation,
  tabsListVariants,
} from '../../../src/ui/tabs-list-variants';

describe('tabs-list-variants', () => {
  describe('tabsListVariants()', () => {
    describe('valid', () => {
      it('gives the default look and the horizontal direction without options', () => {
        const actual = tabsListVariants();
        expect(actual).toBe(tabsListVariants({ variant: 'default', orientation: 'horizontal' }));
        expect(actual.split(' ')).toContain('h-7');
      });

      it('gives each look its own classes', () => {
        const actual = new Set(TABS_LIST_VARIANTS.map((variant) => tabsListVariants({ variant })));
        expect(actual.size).toBe(TABS_LIST_VARIANTS.length);
      });

      it('gives each direction its own classes', () => {
        const actual = new Set(
          TABS_ORIENTATIONS.map((orientation) => tabsListVariants({ orientation })),
        );
        expect(actual.size).toBe(TABS_ORIENTATIONS.length);
      });

      it('lets a class of className win over one of the same kind', () => {
        const actual = tabsListVariants({ className: 'h-10' }).split(' ');
        expect(actual).toContain('h-10');
        expect(actual).not.toContain('h-7');
      });
    });

    describe('throws', () => {
      it('rejects a look that is not one of TABS_LIST_VARIANTS', () => {
        // The value is not a look, to check the function's guard.
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const variant = 'huge' as unknown as TabsListVariant;
        const message = `'options.variant' must be one of default, line, got "huge"`;
        const call = () => tabsListVariants({ variant });
        expect(call).toThrow(new Error(message));
      });

      it('rejects a direction that is not one of TABS_ORIENTATIONS', () => {
        // The value is not a direction, to check the function's guard.
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const orientation = 'diagonal' as unknown as TabsOrientation;
        const message = `'options.orientation' must be one of horizontal, vertical, got "diagonal"`;
        const call = () => tabsListVariants({ orientation });
        expect(call).toThrow(new Error(message));
      });
    });
  });
});
