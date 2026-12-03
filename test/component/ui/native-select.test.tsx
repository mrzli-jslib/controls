import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from '../../../src/ui/native-select';

describe('native-select', () => {
  describe('NativeSelect()', () => {
    it('selects an option', async () => {
      const screen = await render(
        <NativeSelect aria-label='Unit' defaultValue='day'>
          <NativeSelectOption value='day'>Day</NativeSelectOption>
          <NativeSelectOption value='week'>Week</NativeSelectOption>
        </NativeSelect>,
      );
      const select = screen.getByRole('combobox', { name: 'Unit' });
      await expect.element(select).toHaveValue('day');
      await userEvent.selectOptions(select, 'week');
      await expect.element(select).toHaveValue('week');
    });

    it('is as tall as a button of its size', async () => {
      const screen = await render(
        <>
          <NativeSelect aria-label='Default'>
            <NativeSelectOption value='day'>Day</NativeSelectOption>
          </NativeSelect>
          <NativeSelect aria-label='Small' size='sm'>
            <NativeSelectOption value='day'>Day</NativeSelectOption>
          </NativeSelect>
        </>,
      );
      await expect
        .element(screen.getByRole('combobox', { name: 'Default' }))
        .toHaveStyle({ height: '28px' });
      await expect
        .element(screen.getByRole('combobox', { name: 'Small' }))
        .toHaveStyle({ height: '24px' });
    });
  });

  describe('NativeSelectOption()', () => {
    it('is an option of the select', async () => {
      const screen = await render(
        <NativeSelect aria-label='Unit'>
          <NativeSelectOption value='day'>Day</NativeSelectOption>
        </NativeSelect>,
      );
      await expect.element(screen.getByRole('option', { name: 'Day' })).toHaveValue('day');
    });
  });

  describe('NativeSelectOptGroup()', () => {
    it('groups options under its label', async () => {
      const screen = await render(
        <NativeSelect aria-label='Unit'>
          <NativeSelectOptGroup label='Calendar'>
            <NativeSelectOption value='day'>Day</NativeSelectOption>
          </NativeSelectOptGroup>
        </NativeSelect>,
      );
      const group = screen.getByRole('option', { name: 'Day' }).element().parentElement;
      expect(group?.tagName).toBe('OPTGROUP');
      expect(group?.getAttribute('label')).toBe('Calendar');
    });
  });
});
