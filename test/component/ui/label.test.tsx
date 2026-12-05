import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Checkbox } from '../../../src/ui/checkbox';
import { Input } from '../../../src/ui/input';
import { Label } from '../../../src/ui/label';

describe('label', () => {
  describe('Label()', () => {
    it('names the control that its htmlFor points to', async () => {
      const screen = await render(
        <>
          <Label htmlFor='name'>Name</Label>
          <Input id='name' />
        </>,
      );
      await expect.element(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument();
    });

    it('focuses its control on a click', async () => {
      const screen = await render(
        <>
          <Label htmlFor='name'>Name</Label>
          <Input id='name' />
        </>,
      );
      await screen.getByText('Name').click();
      await expect.element(screen.getByRole('textbox')).toHaveFocus();
    });

    it('dims while the control before it is disabled', async () => {
      const screen = await render(
        <div className='flex'>
          <Input disabled className='peer' />
          <Label>Name</Label>
        </div>,
      );
      const label = screen.getByText('Name').element();
      expect(getComputedStyle(label).opacity).toBe('0.5');
    });

    it('dims while a checkbox before it is disabled', async () => {
      const screen = await render(
        <div className='flex'>
          <Checkbox disabled />
          <Label>Show the grid</Label>
        </div>,
      );
      const label = screen.getByText('Show the grid').element();
      expect(getComputedStyle(label).opacity).toBe('0.5');
    });

    it('stays opaque while a checkbox before it is enabled', async () => {
      const screen = await render(
        <div className='flex'>
          <Checkbox />
          <Label>Show the grid</Label>
        </div>,
      );
      const label = screen.getByText('Show the grid').element();
      expect(getComputedStyle(label).opacity).toBe('1');
    });

    it('merges a class of className over its own', async () => {
      const screen = await render(<Label className='gap-4'>Name</Label>);
      const label = screen.getByText('Name').element();
      expect(label.classList.contains('gap-4')).toBe(true);
      expect(label.classList.contains('gap-2')).toBe(false);
    });
  });
});
