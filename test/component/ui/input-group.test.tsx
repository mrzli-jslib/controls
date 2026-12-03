import { Search } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '../../../src/ui/input-group';

// No box shadow, as the box has while its input has no focus.
const NO_SHADOW = 'none';

function box(input: Element): HTMLElement {
  const parent = input.parentElement;
  if (parent === null) {
    throw new Error('no box around the input');
  }
  return parent;
}

describe('input-group', () => {
  describe('InputGroup()', () => {
    it('shows a focus ring while its input has the focus', async () => {
      const screen = await render(
        <InputGroup>
          <input aria-label='Symbol' />
        </InputGroup>,
      );
      const input = screen.getByRole('textbox', { name: 'Symbol' });
      const group = box(input.element());
      expect(getComputedStyle(group).boxShadow).toBe(NO_SHADOW);
      // A text field matches :focus-visible also when a click focuses it.
      await input.click();
      await expect.element(input).toHaveFocus();
      await expect.poll(() => getComputedStyle(group).boxShadow).not.toBe(NO_SHADOW);
    });

    it('shows a ring in the destructive color while its input is invalid', async () => {
      const screen = await render(
        <InputGroup>
          <input aria-label='Valid' />
        </InputGroup>,
      );
      const invalid = await render(
        <InputGroup>
          <input aria-label='Invalid' aria-invalid='true' />
        </InputGroup>,
      );
      const validBox = box(screen.getByRole('textbox', { name: 'Valid' }).element());
      const invalidBox = box(invalid.getByRole('textbox', { name: 'Invalid' }).element());
      expect(getComputedStyle(invalidBox).boxShadow).not.toBe(NO_SHADOW);
      expect(getComputedStyle(invalidBox).borderColor).not.toBe(
        getComputedStyle(validBox).borderColor,
      );
    });

    it('takes the classes of its box, such as a width', async () => {
      const screen = await render(
        <InputGroup className='w-40'>
          <input aria-label='Symbol' />
        </InputGroup>,
      );
      const group = box(screen.getByRole('textbox', { name: 'Symbol' }).element());
      expect(group.getBoundingClientRect().width).toBe(160);
    });
  });

  describe('InputGroupAddon()', () => {
    it('stands before the input at the start, and after it at the end', async () => {
      const screen = await render(
        <InputGroup>
          <InputGroupAddon align='inline-end'>
            <span>end</span>
          </InputGroupAddon>
          <input aria-label='Symbol' />
          <InputGroupAddon align='inline-start'>
            <Search aria-label='Search' />
          </InputGroupAddon>
        </InputGroup>,
      );
      const input = screen
        .getByRole('textbox', { name: 'Symbol' })
        .element()
        .getBoundingClientRect();
      const start = screen.getByLabelText('Search').element().getBoundingClientRect();
      const end = screen.getByText('end').element().getBoundingClientRect();
      expect(start.right).toBeLessThanOrEqual(input.left);
      expect(end.left).toBeGreaterThanOrEqual(input.right);
    });
  });

  describe('InputGroupButton()', () => {
    it('is a small square ghost button', async () => {
      const screen = await render(
        <InputGroupButton aria-label='Clear'>
          <Search />
        </InputGroupButton>,
      );
      const button = screen.getByRole('button', { name: 'Clear' }).element();
      const rect = button.getBoundingClientRect();
      expect(rect.width).toBe(24);
      expect(rect.height).toBe(24);
      expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });
  });

  describe('InputGroupInput()', () => {
    it('has no box of its own, and fills the line beside the addons', async () => {
      const screen = await render(
        <InputGroup className='w-40'>
          <InputGroupInput aria-label='Symbol' />
          <InputGroupAddon align='inline-end'>
            <InputGroupButton aria-label='Clear'>
              <Search />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>,
      );
      const input = screen.getByRole('textbox', { name: 'Symbol' }).element();
      expect(getComputedStyle(input).borderTopWidth).toBe('0px');
      const group = box(input).getBoundingClientRect();
      const button = screen
        .getByRole('button', { name: 'Clear' })
        .element()
        .getBoundingClientRect();
      // The input reaches from the box's inner start to the addon.
      expect(input.getBoundingClientRect().left).toBe(group.left + 1);
      expect(input.getBoundingClientRect().right).toBeGreaterThan(group.left + 100);
      expect(input.getBoundingClientRect().right).toBeLessThanOrEqual(button.left);
    });
  });
});
