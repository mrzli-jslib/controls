import type { ClassValue } from 'clsx';
import { describe, expect, it } from 'vitest';

import { cn } from '../../src/cn';

describe('cn', () => {
  describe('cn()', () => {
    interface Example {
      readonly description: string;
      readonly input: readonly ClassValue[];
      readonly expected: string;
    }
    const EXAMPLES: readonly Example[] = [
      { description: 'no class names', input: [], expected: '' },
      { description: 'joins class names', input: ['px-2', 'text-sm'], expected: 'px-2 text-sm' },
      {
        description: 'leaves out false and undefined',
        input: ['px-2', false, undefined, 'text-sm'],
        expected: 'px-2 text-sm',
      },
      {
        description: 'takes arrays and the true keys of objects',
        input: [['px-2', ['py-1']], { 'text-sm': true, 'font-bold': false }],
        expected: 'px-2 py-1 text-sm',
      },
      {
        description: 'keeps the later of two classes of the same kind',
        input: ['px-2 text-sm', 'px-4'],
        expected: 'text-sm px-4',
      },
      {
        description: 'keeps the later of two colors from the theme',
        input: ['bg-primary', 'bg-muted'],
        expected: 'bg-muted',
      },
      {
        description: 'keeps classes of different variants apart',
        input: ['bg-muted', 'hover:bg-primary', 'data-[state=selected]:bg-muted'],
        expected: 'bg-muted hover:bg-primary data-[state=selected]:bg-muted',
      },
    ];
    for (const { description, input, expected } of EXAMPLES) {
      it(description, () => {
        const actual = cn(...input);
        expect(actual).toBe(expected);
      });
    }
  });
});
