import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Separator } from '../../../src/ui/separator';

describe('separator', () => {
  describe('Separator()', () => {
    it('is a horizontal line as wide as its box, 1 px thick', async () => {
      const screen = await render(
        <div className='w-40'>
          <Separator data-testid='line' />
        </div>,
      );
      const line = screen.getByTestId('line');
      await expect.element(line).toHaveAttribute('data-orientation', 'horizontal');
      const box = line.element().getBoundingClientRect();
      expect(box.width).toBe(160);
      expect(box.height).toBe(1);
    });

    it('is a vertical line as tall as its row, 1 px wide', async () => {
      const screen = await render(
        <div className='flex h-10'>
          <Separator orientation='vertical' data-testid='line' />
        </div>,
      );
      const line = screen.getByTestId('line');
      await expect.element(line).toHaveAttribute('data-orientation', 'vertical');
      const box = line.element().getBoundingClientRect();
      expect(box.width).toBe(1);
      expect(box.height).toBe(40);
    });

    it('takes the width or the height of a caller over its own', async () => {
      const screen = await render(
        <div className='flex h-10 flex-col'>
          <Separator data-testid='horizontal' className='h-0.5 w-12' />
          <div className='flex h-10'>
            <Separator orientation='vertical' data-testid='vertical' className='h-6 w-0.5' />
          </div>
        </div>,
      );
      const horizontal = screen.getByTestId('horizontal').element().getBoundingClientRect();
      expect(horizontal.width).toBe(48);
      expect(horizontal.height).toBe(2);
      const vertical = screen.getByTestId('vertical').element().getBoundingClientRect();
      expect(vertical.width).toBe(2);
      expect(vertical.height).toBe(24);
    });

    it('has the role separator', async () => {
      const screen = await render(<Separator />);
      await expect.element(screen.getByRole('separator')).toBeInTheDocument();
    });
  });
});
