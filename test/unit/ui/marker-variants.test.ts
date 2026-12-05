import { describe, expect, it } from 'vitest';

import {
  MARKER_VARIANTS,
  type MarkerVariant,
  markerVariants,
} from '../../../src/ui/marker-variants';

describe('marker-variants', () => {
  describe('markerVariants()', () => {
    describe('valid', () => {
      it('gives the default look without options', () => {
        const actual = markerVariants();
        expect(actual).toBe(markerVariants({ variant: 'default' }));
        expect(actual.split(' ')).toContain('text-muted-foreground');
      });

      it('gives each look its own classes', () => {
        const actual = new Set(MARKER_VARIANTS.map((variant) => markerVariants({ variant })));
        expect(actual.size).toBe(MARKER_VARIANTS.length);
      });

      it('lets a class of className win over one of the same kind', () => {
        const actual = markerVariants({ className: 'gap-4' }).split(' ');
        expect(actual).toContain('gap-4');
        expect(actual).not.toContain('gap-2');
      });
    });

    describe('throws', () => {
      it('throws for a look that is none of the list', () => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const variant = 'huge' as unknown as MarkerVariant;
        const message = `'options.variant' must be one of default, separator, border, got "huge"`;
        expect(() => markerVariants({ variant })).toThrow(new Error(message));
      });
    });
  });
});
