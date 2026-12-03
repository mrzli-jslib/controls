import { describe, expect, it } from 'vitest';

import { BADGE_VARIANTS, type BadgeVariant, badgeVariants } from '../../../src/ui/badge-variants';

describe('badge-variants', () => {
  describe('badgeVariants()', () => {
    describe('valid', () => {
      it('gives the default look without options', () => {
        const actual = badgeVariants();
        expect(actual).toBe(badgeVariants({ variant: 'default' }));
        expect(actual.split(' ')).toContain('bg-primary');
      });

      it('gives each look its own classes', () => {
        const actual = new Set(BADGE_VARIANTS.map((variant) => badgeVariants({ variant })));
        expect(actual.size).toBe(BADGE_VARIANTS.length);
      });

      it('lets a class of className win over one of the same kind', () => {
        const actual = badgeVariants({ className: 'h-8' }).split(' ');
        expect(actual).toContain('h-8');
        expect(actual).not.toContain('h-5');
      });
    });

    describe('throws', () => {
      it('throws for a look that is none of the list', () => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const variant = 'huge' as unknown as BadgeVariant;
        const message = `'options.variant' must be one of default, secondary, destructive, outline, ghost, link, got "huge"`;
        expect(() => badgeVariants({ variant })).toThrow(new Error(message));
      });
    });
  });
});
