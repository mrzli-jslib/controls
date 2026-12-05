import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { Switch } from '../../../src/ui/switch';

describe('switch', () => {
  describe('Switch()', () => {
    it('is named by the label around it, and turns on with a click', async () => {
      const onCheckedChange = vi.fn<(checked: boolean, details: unknown) => void>();
      const screen = await render(
        // The rule does not know that a Switch is a control. Base UI documents
        // a label around it as the way to name it.
        // oxlint-disable-next-line jsx-a11y/label-has-associated-control
        <label>
          <Switch onCheckedChange={onCheckedChange} />
          Live updates
        </label>,
      );
      const control = screen.getByRole('switch', { name: 'Live updates' });
      await expect.element(control).not.toBeChecked();
      await control.click();
      await expect.element(control).toBeChecked();
      expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    });

    it('starts on with defaultChecked', async () => {
      const screen = await render(<Switch aria-label='Live' defaultChecked />);
      await expect.element(screen.getByRole('switch', { name: 'Live' })).toBeChecked();
    });

    it('does not change while disabled, and dims', async () => {
      const screen = await render(<Switch aria-label='Live' disabled />);
      const control = screen.getByRole('switch', { name: 'Live' });
      await control.click({ force: true });
      await expect.element(control).not.toBeChecked();
      expect(getComputedStyle(control.element()).opacity).toBe('0.5');
    });

    it('is smaller in the small size', async () => {
      const screen = await render(
        <>
          <Switch aria-label='Default' />
          <Switch aria-label='Small' size='sm' />
        </>,
      );
      const normal = screen.getByRole('switch', { name: 'Default' }).element();
      const small = screen.getByRole('switch', { name: 'Small' }).element();
      expect(small.getBoundingClientRect().width).toBeLessThan(
        normal.getBoundingClientRect().width,
      );
    });

    it('takes a height and a width of className over its size', async () => {
      const screen = await render(
        <>
          <Switch aria-label='Default' className='h-8 w-12' />
          <Switch aria-label='Small' size='sm' className='h-8 w-12' />
        </>,
      );
      for (const name of ['Default', 'Small']) {
        const rect = screen.getByRole('switch', { name }).element().getBoundingClientRect();
        expect(rect.height).toBe(32);
        expect(rect.width).toBe(48);
      }
    });

    it('merges a class of className over its own', async () => {
      const screen = await render(<Switch aria-label='Live' className='rounded-none' />);
      const element = screen.getByRole('switch', { name: 'Live' }).element();
      expect(element.classList.contains('rounded-none')).toBe(true);
      expect(element.classList.contains('rounded-lg')).toBe(false);
    });
  });
});
