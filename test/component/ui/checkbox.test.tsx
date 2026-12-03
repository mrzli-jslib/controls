import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { Checkbox } from '../../../src/ui/checkbox';

describe('checkbox', () => {
  describe('Checkbox()', () => {
    it('is named by the label around it, and checks on a click', async () => {
      const onCheckedChange = vi.fn<(checked: boolean, details: unknown) => void>();
      const screen = await render(
        // The rule does not know that a Checkbox is a control. Base UI documents
        // a label around it as the way to name it.
        // oxlint-disable-next-line jsx-a11y/label-has-associated-control
        <label>
          <Checkbox onCheckedChange={onCheckedChange} />
          Show the grid
        </label>,
      );
      const checkbox = screen.getByRole('checkbox', { name: 'Show the grid' });
      await expect.element(checkbox).not.toBeChecked();
      await checkbox.click();
      await expect.element(checkbox).toBeChecked();
      expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    });

    it('starts checked with defaultChecked', async () => {
      const screen = await render(<Checkbox aria-label='Grid' defaultChecked />);
      await expect.element(screen.getByRole('checkbox', { name: 'Grid' })).toBeChecked();
    });

    it('does not change while disabled', async () => {
      const screen = await render(<Checkbox aria-label='Grid' disabled />);
      const checkbox = screen.getByRole('checkbox', { name: 'Grid' });
      await checkbox.click({ force: true });
      await expect.element(checkbox).not.toBeChecked();
    });

    it('dims while disabled, though its element is not a native control', async () => {
      const screen = await render(
        <>
          <Checkbox aria-label='On' data-testid='on' />
          <Checkbox aria-label='Off' data-testid='off' disabled />
        </>,
      );
      const on = getComputedStyle(screen.getByTestId('on').element()).opacity;
      const off = getComputedStyle(screen.getByTestId('off').element()).opacity;
      expect(on).toBe('1');
      expect(off).toBe('0.5');
    });
  });
});
