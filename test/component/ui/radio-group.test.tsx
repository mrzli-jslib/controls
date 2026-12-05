import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { RadioGroup, RadioGroupItem } from '../../../src/ui/radio-group';

describe('radio-group', () => {
  describe('RadioGroup()', () => {
    it('selects the item that is clicked, and tells its value', async () => {
      const onValueChange = vi.fn<(value: unknown, details: unknown) => void>();
      const screen = await render(
        <RadioGroup aria-label='Size' defaultValue='small' onValueChange={onValueChange}>
          <RadioGroupItem value='small' aria-label='Small' />
          <RadioGroupItem value='large' aria-label='Large' />
        </RadioGroup>,
      );
      const small = screen.getByRole('radio', { name: 'Small' });
      const large = screen.getByRole('radio', { name: 'Large' });
      await expect.element(small).toBeChecked();
      await large.click();
      await expect.element(large).toBeChecked();
      await expect.element(small).not.toBeChecked();
      expect(onValueChange).toHaveBeenCalledWith('large', expect.anything());
    });

    it('is named by aria-label, and its items by the labels around them', async () => {
      const screen = await render(
        <RadioGroup aria-label='Size'>
          {/* The rule does not know that a RadioGroupItem is a control. */}
          {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label>
            <RadioGroupItem value='small' />
            Small
          </label>
        </RadioGroup>,
      );
      await expect.element(screen.getByRole('radiogroup', { name: 'Size' })).toBeVisible();
      await expect.element(screen.getByRole('radio', { name: 'Small' })).toBeVisible();
    });

    it('takes values that are not strings', async () => {
      const onValueChange = vi.fn<(value: number, details: unknown) => void>();
      const screen = await render(
        <RadioGroup<number> aria-label='Size' onValueChange={onValueChange}>
          <RadioGroupItem value={1} aria-label='One' />
          <RadioGroupItem value={2} aria-label='Two' />
        </RadioGroup>,
      );
      await screen.getByRole('radio', { name: 'Two' }).click();
      expect(onValueChange).toHaveBeenCalledWith(2, expect.anything());
    });

    it('moves the selection with the arrow keys', async () => {
      const screen = await render(
        <RadioGroup aria-label='Size' defaultValue='small'>
          <RadioGroupItem value='small' aria-label='Small' />
          <RadioGroupItem value='large' aria-label='Large' />
        </RadioGroup>,
      );
      const small = screen.getByRole('radio', { name: 'Small' });
      await small.click();
      await userEvent.keyboard('{ArrowDown}');
      await expect.element(screen.getByRole('radio', { name: 'Large' })).toBeChecked();
    });

    it('changes nothing while disabled, and dims its items', async () => {
      const screen = await render(
        <RadioGroup aria-label='Size' defaultValue='small' disabled>
          <RadioGroupItem value='small' aria-label='Small' />
          <RadioGroupItem value='large' aria-label='Large' />
        </RadioGroup>,
      );
      const large = screen.getByRole('radio', { name: 'Large' });
      await large.click({ force: true });
      await expect.element(large).not.toBeChecked();
      expect(getComputedStyle(large.element()).opacity).toBe('0.5');
    });

    it('merges a class of className over its own', async () => {
      const screen = await render(<RadioGroup aria-label='Size' className='w-40' />);
      const group = screen.getByRole('radiogroup').element();
      expect(group.classList.contains('w-40')).toBe(true);
      expect(group.classList.contains('w-full')).toBe(false);
    });
  });

  describe('RadioGroupItem()', () => {
    it('merges a class of className over its own', async () => {
      const screen = await render(
        <RadioGroup aria-label='Size'>
          <RadioGroupItem value='small' aria-label='Small' className='size-6' />
        </RadioGroup>,
      );
      const item = screen.getByRole('radio', { name: 'Small' }).element();
      expect(item.getBoundingClientRect().width).toBe(24);
    });
  });
});
