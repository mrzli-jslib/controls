import { Search } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '../../../src/ui/input-group';
import { effectiveOpacity } from '../effective-opacity';
import { movePointerAway } from '../move-pointer-away';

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

    it('shows a ring in the destructive color while its textarea is invalid', async () => {
      const screen = await render(
        <div>
          <InputGroup>
            <InputGroupTextarea aria-label='Valid' />
          </InputGroup>
          <InputGroup>
            <InputGroupTextarea aria-label='Invalid' aria-invalid='true' />
          </InputGroup>
        </div>,
      );
      const validBox = box(screen.getByRole('textbox', { name: 'Valid' }).element());
      const invalidBox = box(screen.getByRole('textbox', { name: 'Invalid' }).element());
      expect(getComputedStyle(validBox).boxShadow).toBe(NO_SHADOW);
      expect(getComputedStyle(invalidBox).boxShadow).not.toBe(NO_SHADOW);
      expect(getComputedStyle(invalidBox).borderColor).not.toBe(
        getComputedStyle(validBox).borderColor,
      );
    });

    it('shows the focus ring while its textarea has the focus', async () => {
      const screen = await render(
        <InputGroup>
          <InputGroupTextarea aria-label='Notes' />
        </InputGroup>,
      );
      const textarea = screen.getByRole('textbox', { name: 'Notes' });
      const group = box(textarea.element());
      expect(getComputedStyle(group).boxShadow).toBe(NO_SHADOW);
      await textarea.click();
      await expect.poll(() => getComputedStyle(group).boxShadow).not.toBe(NO_SHADOW);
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

    it('gives its input a padding of 8 px on the side away from an addon above or below it', async () => {
      const screen = await render(
        <div>
          <InputGroup>
            <InputGroupInput aria-label='Above' />
            <InputGroupAddon align='block-end'>
              <InputGroupText>below</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup>
            <InputGroupAddon align='block-start'>
              <InputGroupText>above</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput aria-label='Below' />
          </InputGroup>
        </div>,
      );
      const above = getComputedStyle(screen.getByRole('textbox', { name: 'Above' }).element());
      const below = getComputedStyle(screen.getByRole('textbox', { name: 'Below' }).element());
      expect(above.paddingTop).toBe('8px');
      expect(below.paddingBottom).toBe('8px');
    });

    it('is a group that its aria-label names', async () => {
      const screen = await render(
        <InputGroup aria-label='Price'>
          <InputGroupInput aria-label='Amount' />
        </InputGroup>,
      );
      await expect.element(screen.getByRole('group', { name: 'Price' })).toBeVisible();
    });

    describe('data-disabled', () => {
      interface Example {
        readonly description: string;
        readonly input: boolean | '' | 'true' | 'false' | undefined;
        // The attribute's value, or undefined when it is left out.
        readonly expected: string | undefined;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'renders it empty, as Base UI sets it', input: '', expected: '' },
        { description: 'renders it for true', input: true, expected: 'true' },
        { description: "renders it for 'true'", input: 'true', expected: 'true' },
        { description: 'leaves it out for false', input: false, expected: undefined },
        { description: "leaves it out for 'false'", input: 'false', expected: undefined },
        { description: 'leaves it out when it is left out', input: undefined, expected: undefined },
      ];
      for (const { description, input, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <InputGroup aria-label='Price' data-disabled={input}>
              <InputGroupInput aria-label='Amount' />
            </InputGroup>,
          );
          const actual =
            screen.getByRole('group', { name: 'Price' }).element().getAttribute('data-disabled') ??
            undefined;
          expect(actual).toBe(expected);
        });
      }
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

    it('stands above or below the input in a block place, which makes the box taller', async () => {
      const screen = await render(
        <InputGroup className='w-40'>
          <InputGroupAddon align='block-end'>
            <span>below</span>
          </InputGroupAddon>
          <InputGroupTextarea aria-label='Notes' />
          <InputGroupAddon align='block-start'>
            <span>above</span>
          </InputGroupAddon>
        </InputGroup>,
      );
      const textarea = screen
        .getByRole('textbox', { name: 'Notes' })
        .element()
        .getBoundingClientRect();
      const above = screen.getByText('above').element().getBoundingClientRect();
      const below = screen.getByText('below').element().getBoundingClientRect();
      expect(above.bottom).toBeLessThanOrEqual(textarea.top);
      expect(below.top).toBeGreaterThanOrEqual(textarea.bottom);
      const group = box(screen.getByRole('textbox', { name: 'Notes' }).element());
      expect(group.getBoundingClientRect().height).toBeGreaterThan(28);
    });

    it('focuses the input when a click lands on it', async () => {
      const screen = await render(
        <InputGroup>
          <InputGroupAddon>
            <span>https://</span>
          </InputGroupAddon>
          <InputGroupInput aria-label='Address' />
        </InputGroup>,
      );
      await screen.getByText('https://').click();
      await expect.element(screen.getByRole('textbox', { name: 'Address' })).toHaveFocus();
    });

    it('does not focus the input when a click lands on a button in it', async () => {
      const screen = await render(
        <InputGroup>
          <InputGroupInput aria-label='Address' />
          <InputGroupAddon align='inline-end'>
            <InputGroupButton aria-label='Copy'>Copy</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>,
      );
      await screen.getByRole('button', { name: 'Copy' }).click();
      await expect.element(screen.getByRole('textbox', { name: 'Address' })).not.toHaveFocus();
    });

    it('runs the onClick of a caller, which can keep it from focusing', async () => {
      const screen = await render(
        <InputGroup>
          <InputGroupAddon
            onClick={(event) => {
              event.preventDefault();
            }}
          >
            <span>https://</span>
          </InputGroupAddon>
          <InputGroupInput aria-label='Address' />
        </InputGroup>,
      );
      await screen.getByText('https://').click();
      await expect.element(screen.getByRole('textbox', { name: 'Address' })).not.toHaveFocus();
    });

    it('dims what is not a button once in a disabled group, where a disabled button dims itself', async () => {
      const screen = await render(
        <InputGroup data-disabled>
          <InputGroupInput aria-label='Price' disabled />
          <InputGroupAddon>
            <InputGroupText>USD</InputGroupText>
          </InputGroupAddon>
          <InputGroupAddon align='inline-end'>
            <span>per share</span>
            <InputGroupButton aria-label='Clear' disabled>
              <Search />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>,
      );
      expect(effectiveOpacity(screen.getByText('USD').element())).toBe(0.5);
      expect(effectiveOpacity(screen.getByText('per share').element())).toBe(0.5);
      expect(effectiveOpacity(screen.getByRole('button', { name: 'Clear' }).element())).toBe(0.5);
    });

    it('does not dim in a group that is not disabled, such as with data-disabled false', async () => {
      const screen = await render(
        <InputGroup data-disabled={false}>
          <InputGroupInput aria-label='Price' />
          <InputGroupAddon>
            <InputGroupText>USD</InputGroupText>
          </InputGroupAddon>
          <InputGroupAddon align='inline-end'>
            <span>per share</span>
            <InputGroupButton aria-label='Clear'>
              <Search />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>,
      );
      expect(effectiveOpacity(screen.getByText('USD').element())).toBe(1);
      expect(effectiveOpacity(screen.getByText('per share').element())).toBe(1);
      expect(effectiveOpacity(screen.getByRole('button', { name: 'Clear' }).element())).toBe(1);
    });
  });

  describe('InputGroupText()', () => {
    it('is in a muted color', async () => {
      const screen = await render(<InputGroupText>USD</InputGroupText>);
      const text = screen.getByText('USD').element();
      expect(getComputedStyle(text).color).not.toBe(getComputedStyle(document.body).color);
    });
  });

  describe('InputGroupButton()', () => {
    it('is a small square ghost button with the icon-xs size', async () => {
      await movePointerAway();
      const screen = await render(
        <InputGroupButton size='icon-xs' aria-label='Clear'>
          <Search />
        </InputGroupButton>,
      );
      const button = screen.getByRole('button', { name: 'Clear' }).element();
      const rect = button.getBoundingClientRect();
      expect(rect.width).toBe(24);
      expect(rect.height).toBe(24);
      expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });

    it('is as tall as its size says', async () => {
      const screen = await render(
        <div>
          <InputGroupButton>xs</InputGroupButton>
          <InputGroupButton size='sm'>sm</InputGroupButton>
          <InputGroupButton size='icon-sm' aria-label='icon-sm' />
        </div>,
      );
      const height = (name: string) =>
        screen.getByRole('button', { name }).element().getBoundingClientRect().height;
      expect(height('xs')).toBe(20);
      expect(height('sm')).toBe(28);
      expect(height('icon-sm')).toBe(28);
    });

    it('takes the look of a caller over the ghost one', async () => {
      const screen = await render(<InputGroupButton variant='default'>Go</InputGroupButton>);
      const button = screen.getByRole('button', { name: 'Go' }).element();
      expect(getComputedStyle(button).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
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
