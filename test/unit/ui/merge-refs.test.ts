import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { mergeRefs } from '../../../src/ui/merge-refs';

// An element as React would pass it to a ref, here any object.
const ELEMENT = { id: 'box' };

describe('merge-refs', () => {
  describe('mergeRefs()', () => {
    it('calls each callback ref with the element', () => {
      const first = vi.fn<(element: typeof ELEMENT | null) => void>();
      const second = vi.fn<(element: typeof ELEMENT | null) => void>();
      const actual = mergeRefs([first, second]);
      actual(ELEMENT);
      expect(first).toHaveBeenCalledExactlyOnceWith(ELEMENT);
      expect(second).toHaveBeenCalledExactlyOnceWith(ELEMENT);
    });

    it('sets the current of each ref object to the element', () => {
      const ref = createRef<typeof ELEMENT>();
      const actual = mergeRefs([ref]);
      actual(ELEMENT);
      expect(ref.current).toBe(ELEMENT);
    });

    it('gives each ref nothing when the element leaves', () => {
      const ref = createRef<typeof ELEMENT>();
      const callback = vi.fn<(element: typeof ELEMENT | null) => void>();
      const actual = mergeRefs([ref, callback]);
      actual(ELEMENT);
      // React gives a ref null when its element leaves.
      // oxlint-disable-next-line unicorn/no-null
      actual(null);
      expect(ref.current).toBeNull();
      expect(callback.mock.lastCall?.[0]).toBeNull();
    });

    it('skips refs that are left out', () => {
      const ref = createRef<typeof ELEMENT>();
      const actual = mergeRefs([undefined, ref]);
      actual(ELEMENT);
      expect(ref.current).toBe(ELEMENT);
    });
  });
});
