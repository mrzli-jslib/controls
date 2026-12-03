import { describe, expect, it } from 'vitest';

import { scrollTopToReveal, windowOf } from '../../src/virtual-window';

describe('virtual-window', () => {
  describe('windowOf()', () => {
    const base = { rowHeight: 20, count: 1000, overscan: 2 };

    it('draws the rows in the viewport and the overscan around them', () => {
      const actual = windowOf({ ...base, scrollTop: 200, viewportHeight: 100 });
      expect(actual).toEqual({ first: 8, end: 17 });
    });

    it('draws a row only part of which is in the viewport', () => {
      const actual = windowOf({ ...base, scrollTop: 210, viewportHeight: 100, overscan: 0 });
      expect(actual).toEqual({ first: 10, end: 16 });
    });

    it('stays within the list at its start', () => {
      const actual = windowOf({ ...base, scrollTop: 0, viewportHeight: 100 });
      expect(actual).toEqual({ first: 0, end: 7 });
    });

    it('stays within the list at its end', () => {
      const actual = windowOf({ ...base, scrollTop: 19_900, viewportHeight: 100 });
      expect(actual).toEqual({ first: 993, end: 1000 });
    });

    it('draws every row of a list shorter than the viewport', () => {
      const actual = windowOf({ ...base, count: 3, scrollTop: 0, viewportHeight: 100 });
      expect(actual).toEqual({ first: 0, end: 3 });
    });

    it('draws nothing for an empty list', () => {
      const actual = windowOf({ ...base, count: 0, scrollTop: 0, viewportHeight: 100 });
      expect(actual).toEqual({ first: 0, end: 0 });
    });

    it('draws nothing for a list scrolled past its end', () => {
      const actual = windowOf({ ...base, count: 10, scrollTop: 5000, viewportHeight: 100 });
      expect(actual).toEqual({ first: 10, end: 10 });
    });
  });

  describe('scrollTopToReveal()', () => {
    const view = { scrollTop: 200, viewportHeight: 100, rowHeight: 20 };

    it('is undefined for the first row in view', () => {
      const actual = scrollTopToReveal({ ...view, index: 10 });
      expect(actual).toBeUndefined();
    });

    it('is undefined for the last row in view', () => {
      const actual = scrollTopToReveal({ ...view, index: 14 });
      expect(actual).toBeUndefined();
    });

    it('puts a row above the view at its top', () => {
      const actual = scrollTopToReveal({ ...view, index: 5 });
      expect(actual).toBe(100);
    });

    it('puts a row below the view at its bottom', () => {
      const actual = scrollTopToReveal({ ...view, index: 15 });
      expect(actual).toBe(220);
    });

    it('shows a row cut at the top edge in full', () => {
      const actual = scrollTopToReveal({ ...view, scrollTop: 210, index: 10 });
      expect(actual).toBe(200);
    });

    it('shows a row cut at the bottom edge in full', () => {
      const actual = scrollTopToReveal({ ...view, scrollTop: 210, index: 15 });
      expect(actual).toBe(220);
    });
  });
});
