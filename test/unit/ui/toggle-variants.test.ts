import { describe, expect, it } from 'vitest';

import {
  TOGGLE_SIZES,
  TOGGLE_VARIANTS,
  type ToggleSize,
  type ToggleVariant,
  toggleVariants,
} from '../../../src/ui/toggle-variants';

describe('toggle-variants', () => {
  describe('toggleVariants()', () => {
    describe('valid', () => {
      it('gives the default look and size without options', () => {
        const actual = toggleVariants();
        expect(actual).toBe(toggleVariants({ variant: 'default', size: 'default' }));
        expect(actual.split(' ')).toContain('h-7');
      });

      it('gives each look its own classes', () => {
        const actual = new Set(TOGGLE_VARIANTS.map((variant) => toggleVariants({ variant })));
        expect(actual.size).toBe(TOGGLE_VARIANTS.length);
      });

      it('gives each size its own classes', () => {
        const actual = new Set(TOGGLE_SIZES.map((size) => toggleVariants({ size })));
        expect(actual.size).toBe(TOGGLE_SIZES.length);
      });

      it('lets a class of className win over one of the same kind', () => {
        const actual = toggleVariants({ size: 'sm', className: 'h-10' }).split(' ');
        expect(actual).toContain('h-10');
        expect(actual).not.toContain('h-6');
      });
    });

    describe('throws', () => {
      it('throws for a look that is none of the list', () => {
        // The value is not a look, to check the function's guard.
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const variant = 'huge' as unknown as ToggleVariant;
        const message = `'options.variant' must be one of default, outline, got "huge"`;
        expect(() => toggleVariants({ variant })).toThrow(new Error(message));
      });

      it('throws for a size that is none of the list', () => {
        // The value is not a size, to check the function's guard.
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const size = 'huge' as unknown as ToggleSize;
        const message = `'options.size' must be one of default, sm, lg, got "huge"`;
        expect(() => toggleVariants({ size })).toThrow(new Error(message));
      });
    });
  });
});
