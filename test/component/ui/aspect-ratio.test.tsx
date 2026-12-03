import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { AspectRatio } from '../../../src/ui/aspect-ratio';

describe('aspect-ratio', () => {
  describe('AspectRatio()', () => {
    describe('valid', () => {
      it('keeps the ratio of its width to its height', async () => {
        const screen = await render(<AspectRatio ratio={2} data-testid='box' className='w-40' />);
        const box = screen.getByTestId('box').element().getBoundingClientRect();
        expect(box.width).toBe(160);
        expect(box.height).toBe(80);
      });

      it('keeps a style of its caller beside the ratio', async () => {
        const screen = await render(
          <AspectRatio ratio={1} data-testid='box' className='w-10' style={{ opacity: 0.5 }} />,
        );
        const box = screen.getByTestId('box').element();
        expect(box.style.opacity).toBe('0.5');
        expect(box.getBoundingClientRect().height).toBe(40);
      });

      it('lets a child fill it', async () => {
        const screen = await render(
          <AspectRatio ratio={2} className='w-40'>
            <div data-testid='child' className='absolute inset-0' />
          </AspectRatio>,
        );
        const box = screen.getByTestId('child').element().getBoundingClientRect();
        expect(box.height).toBe(80);
      });
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly ratio: number;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'zero',
          ratio: 0,
          message: `'ratio' must be a positive, finite number, got 0`,
        },
        {
          description: 'a negative ratio',
          ratio: -1,
          message: `'ratio' must be a positive, finite number, got -1`,
        },
        {
          description: 'NaN',
          ratio: Number.NaN,
          message: `'ratio' must be a positive, finite number, got NaN`,
        },
        {
          description: 'infinity',
          ratio: Number.POSITIVE_INFINITY,
          message: `'ratio' must be a positive, finite number, got Infinity`,
        },
        {
          description: 'a string',
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          ratio: '2' as unknown as number,
          message: `'ratio' must be a positive, finite number, got "2"`,
        },
      ];
      for (const { description, ratio, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            await render(<AspectRatio ratio={ratio} />);
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }
    });
  });
});
