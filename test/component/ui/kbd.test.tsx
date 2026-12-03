import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Kbd, KbdGroup } from '../../../src/ui/kbd';

describe('kbd', () => {
  describe('Kbd()', () => {
    it('renders a <kbd> with its text', async () => {
      const screen = await render(<Kbd>Esc</Kbd>);
      const key = screen.getByText('Esc').element();
      expect(key.tagName).toBe('KBD');
    });

    it('is at least as wide as it is tall', async () => {
      const screen = await render(<Kbd>K</Kbd>);
      const box = screen.getByText('K').element().getBoundingClientRect();
      expect(box.height).toBe(20);
      expect(box.width).toBeGreaterThanOrEqual(20);
    });
  });

  describe('KbdGroup()', () => {
    it('holds the keys of a shortcut in a row', async () => {
      const screen = await render(
        <KbdGroup data-testid='group'>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>,
      );
      const group = screen.getByTestId('group').element();
      expect(group.tagName).toBe('KBD');
      expect(getComputedStyle(group).display).toBe('inline-flex');
      expect(group.querySelectorAll('kbd')).toHaveLength(2);
    });
  });
});
