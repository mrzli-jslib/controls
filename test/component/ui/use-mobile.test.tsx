import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page } from 'vitest/browser';

import { useIsMobile } from '../../../src/ui/use-mobile';

// Vitest's browser page is 414 px wide. A test that changes it puts it back.
afterEach(async () => {
  await page.viewport(414, 896);
});

// Shows what useIsMobile answers.
function MobileText() {
  return <span data-testid='mobile'>{useIsMobile() ? 'mobile' : 'wide'}</span>;
}

describe('use-mobile', () => {
  describe('useIsMobile()', () => {
    it('is true on a screen narrower than 768 px', async () => {
      await page.viewport(767, 600);
      const screen = await render(<MobileText />);
      await expect.element(screen.getByTestId('mobile')).toHaveTextContent('mobile');
    });

    it('is false on a screen 768 px wide or wider', async () => {
      await page.viewport(768, 600);
      const screen = await render(<MobileText />);
      await expect.element(screen.getByTestId('mobile')).toHaveTextContent('wide');
    });

    it('renders again when the screen crosses 768 px', async () => {
      await page.viewport(1024, 600);
      const screen = await render(<MobileText />);
      await expect.element(screen.getByTestId('mobile')).toHaveTextContent('wide');
      await page.viewport(600, 600);
      await expect.element(screen.getByTestId('mobile')).toHaveTextContent('mobile');
      await page.viewport(800, 600);
      await expect.element(screen.getByTestId('mobile')).toHaveTextContent('wide');
    });
  });
});
