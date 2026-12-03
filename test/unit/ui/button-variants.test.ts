import { describe, expect, it } from 'vitest';

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  type ButtonSize,
  type ButtonVariant,
  buttonVariants,
} from '../../../src/ui/button-variants';

describe('button-variants', () => {
  describe('buttonVariants()', () => {
    describe('valid', () => {
      it('gives the default look and size without options', () => {
        const actual = buttonVariants();
        expect(actual).toBe(buttonVariants({ variant: 'default', size: 'default' }));
        expect(actual.split(' ')).toEqual(expect.arrayContaining(['bg-primary', 'h-7']));
      });

      it('gives each look its own classes', () => {
        const actual = new Set(BUTTON_VARIANTS.map((variant) => buttonVariants({ variant })));
        expect(actual.size).toBe(BUTTON_VARIANTS.length);
      });

      it('gives each size its own classes', () => {
        const actual = new Set(BUTTON_SIZES.map((size) => buttonVariants({ size })));
        expect(actual.size).toBe(BUTTON_SIZES.length);
      });

      it('gives an icon size a square', () => {
        const actual = buttonVariants({ size: 'icon-sm' }).split(' ');
        expect(actual).toContain('size-6');
      });

      it('lets a class of className win over one of the same kind', () => {
        const actual = buttonVariants({ size: 'default', className: 'h-9' }).split(' ');
        expect(actual).toContain('h-9');
        expect(actual).not.toContain('h-7');
      });
    });

    describe('throws', () => {
      it('rejects a look that is not one of BUTTON_VARIANTS', () => {
        const call = () => {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          buttonVariants({ variant: 'primary' as ButtonVariant });
        };
        const message = `'options.variant' must be one of default, outline, secondary, ghost, destructive, link, got "primary"`;
        expect(call).toThrow(new Error(message));
      });

      it('rejects a size that is not one of BUTTON_SIZES', () => {
        const call = () => {
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          buttonVariants({ size: 'small' as ButtonSize });
        };
        const message = `'options.size' must be one of default, xs, sm, lg, icon, icon-xs, icon-sm, icon-lg, got "small"`;
        expect(call).toThrow(new Error(message));
      });
    });
  });
});
