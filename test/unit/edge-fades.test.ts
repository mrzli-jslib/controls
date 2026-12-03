import { describe, expect, it } from 'vitest';

import { type EdgeFades, edgeFadesOf, isSameFades, type ScrollPlace } from '../../src/edge-fades';

describe('edge-fades', () => {
  describe('edgeFadesOf()', () => {
    interface Example {
      readonly description: string;
      readonly input: ScrollPlace;
      readonly expected: EdgeFades;
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'shows no fade for content that fits',
        input: { scrollTop: 0, scrollHeight: 100, clientHeight: 100 },
        expected: { top: false, bottom: false },
      },
      {
        description: 'fades only the bottom at the top',
        input: { scrollTop: 0, scrollHeight: 300, clientHeight: 100 },
        expected: { top: false, bottom: true },
      },
      {
        description: 'fades both edges in the middle',
        input: { scrollTop: 100, scrollHeight: 300, clientHeight: 100 },
        expected: { top: true, bottom: true },
      },
      {
        description: 'fades only the top at the bottom',
        input: { scrollTop: 200, scrollHeight: 300, clientHeight: 100 },
        expected: { top: true, bottom: false },
      },
      {
        description: 'counts a fraction of a pixel from an edge as at it',
        input: { scrollTop: 0.5, scrollHeight: 200.8, clientHeight: 199.6 },
        expected: { top: false, bottom: false },
      },
    ];
    for (const { description, input, expected } of EXAMPLES) {
      it(description, () => {
        const actual = edgeFadesOf(input);
        expect(actual).toEqual(expected);
      });
    }
  });

  describe('isSameFades()', () => {
    it('is true for the same edges', () => {
      const actual = isSameFades({ top: true, bottom: false }, { top: true, bottom: false });
      expect(actual).toBe(true);
    });

    it('is false when the top differs', () => {
      const actual = isSameFades({ top: true, bottom: false }, { top: false, bottom: false });
      expect(actual).toBe(false);
    });

    it('is false when the bottom differs', () => {
      const actual = isSameFades({ top: true, bottom: false }, { top: true, bottom: true });
      expect(actual).toBe(false);
    });
  });
});
