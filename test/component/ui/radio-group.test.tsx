import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { RadioGroup, RadioGroupItem } from '../../../src/ui/radio-group';

describe('radio-group', () => {
  describe('RadioGroup()', () => {
    it('selects the item that is clicked, and tells its value', async () => {
      const onValueChange = vi.fn<(value: unknown, details: unknown) => void>();
      const screen = await render(
        <RadioGroup aria-label='Order type' defaultValue='limit' onValueChange={onValueChange}>
          <RadioGroupItem value='limit' aria-label='Limit' />
          <RadioGroupItem value='market' aria-label='Market' />
        </RadioGroup>,
      );
      const limit = screen.getByRole('radio', { name: 'Limit' });
      const market = screen.getByRole('radio', { name: 'Market' });
      await expect.element(limit).toBeChecked();
      await market.click();
      await expect.element(market).toBeChecked();
      await expect.element(limit).not.toBeChecked();
      expect(onValueChange).toHaveBeenCalledWith('market', expect.anything());
    });

    it('is named by aria-label, and its items by the labels around them', async () => {
      const screen = await render(
        <RadioGroup aria-label='Order type'>
          {/* The rule does not know that a RadioGroupItem is a control. */}
          {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label>
            <RadioGroupItem value='limit' />
            Limit
          </label>
        </RadioGroup>,
      );
      await expect.element(screen.getByRole('radiogroup', { name: 'Order type' })).toBeVisible();
      await expect.element(screen.getByRole('radio', { name: 'Limit' })).toBeVisible();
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
        <RadioGroup aria-label='Order type' defaultValue='limit'>
          <RadioGroupItem value='limit' aria-label='Limit' />
          <RadioGroupItem value='market' aria-label='Market' />
        </RadioGroup>,
      );
      const limit = screen.getByRole('radio', { name: 'Limit' });
      await limit.click();
      await userEvent.keyboard('{ArrowDown}');
      await expect.element(screen.getByRole('radio', { name: 'Market' })).toBeChecked();
    });

    it('changes nothing while disabled, and dims its items', async () => {
      const screen = await render(
        <RadioGroup aria-label='Order type' defaultValue='limit' disabled>
          <RadioGroupItem value='limit' aria-label='Limit' />
          <RadioGroupItem value='market' aria-label='Market' />
        </RadioGroup>,
      );
      const market = screen.getByRole('radio', { name: 'Market' });
      await market.click({ force: true });
      await expect.element(market).not.toBeChecked();
      expect(getComputedStyle(market.element()).opacity).toBe('0.5');
    });

    it('merges a class of className over its own', async () => {
      const screen = await render(<RadioGroup aria-label='Order type' className='w-40' />);
      const group = screen.getByRole('radiogroup').element();
      expect(group.classList.contains('w-40')).toBe(true);
      expect(group.classList.contains('w-full')).toBe(false);
    });
  });

  describe('RadioGroupItem()', () => {
    it('merges a class of className over its own', async () => {
      const screen = await render(
        <RadioGroup aria-label='Order type'>
          <RadioGroupItem value='limit' aria-label='Limit' className='size-6' />
        </RadioGroup>,
      );
      const item = screen.getByRole('radio', { name: 'Limit' }).element();
      expect(item.getBoundingClientRect().width).toBe(24);
    });
  });
});
