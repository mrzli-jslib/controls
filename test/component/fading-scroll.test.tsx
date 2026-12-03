import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { FadingScroll } from '../../src/fading-scroll';

interface RowsProps {
  readonly count: number;
}

// A box 100 px tall, of rows 20 px each.
function Rows({ count }: RowsProps): ReactNode {
  return (
    <FadingScroll className='h-[100px]'>
      {Array.from({ length: count }, (_item, row) => (
        <div key={row} className='h-[20px]'>{`Row ${row + 1}`}</div>
      ))}
    </FadingScroll>
  );
}

function boxOf(container: HTMLElement): HTMLElement {
  const box = container.firstElementChild;
  if (!(box instanceof HTMLElement)) {
    throw new Error('no scroll box rendered');
  }
  return box;
}

function fadesOf(box: HTMLElement): readonly (string | undefined)[] {
  return [box.dataset['fadeTop'], box.dataset['fadeBottom']];
}

describe('fading-scroll', () => {
  describe('FadingScroll()', () => {
    it('fades its bottom edge while rows are below, its top while rows are above, and neither at the ends', async () => {
      const screen = await render(<Rows count={20} />);
      const box = boxOf(screen.container);
      await expect.poll(() => fadesOf(box)).toEqual(['false', 'true']);
      box.scrollTop = 100;
      await expect.poll(() => fadesOf(box)).toEqual(['true', 'true']);
      box.scrollTop = box.scrollHeight;
      await expect.poll(() => fadesOf(box)).toEqual(['true', 'false']);
    });

    it('shows no fade while its rows fit, and fades its bottom once rows are added past it', async () => {
      const screen = await render(<Rows count={3} />);
      const box = boxOf(screen.container);
      await expect.poll(() => fadesOf(box)).toEqual(['false', 'false']);
      await screen.rerender(<Rows count={10} />);
      await expect.poll(() => fadesOf(box)).toEqual(['false', 'true']);
    });

    it('masks the faded edges', async () => {
      const screen = await render(<Rows count={20} />);
      const box = boxOf(screen.container);
      await expect.poll(() => fadesOf(box)).toEqual(['false', 'true']);
      expect(getComputedStyle(box).maskImage).toContain('linear-gradient');
      expect(getComputedStyle(box).getPropertyValue('--fade-bottom')).toBe('1.5em');
      expect(getComputedStyle(box).getPropertyValue('--fade-top')).toBe('0px');
    });
  });
});
