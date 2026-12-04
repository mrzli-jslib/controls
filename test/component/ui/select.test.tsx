import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../../../src/ui/select';
import type { SelectSize } from '../../../src/ui/select-sizes';
import { effectiveOpacity } from '../effective-opacity';
import { themeColor } from '../theme-color';

const UNITS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
] as const;

// No background, as an item has while it is not highlighted.
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

interface UnitsProps {
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string | null) => void;
  readonly disabled?: boolean;
  readonly size?: SelectSize;
  readonly triggerClassName?: string;
  readonly alignItemWithTrigger?: boolean;
  readonly placeholder?: string;
}

// A select of units, labeled by their items.
function Units({
  defaultValue,
  onValueChange,
  disabled,
  size,
  triggerClassName,
  alignItemWithTrigger,
  placeholder,
}: UnitsProps) {
  return (
    <div className='p-20'>
      <Select
        items={UNITS}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger aria-label='Unit' size={size} className={triggerClassName}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={alignItemWithTrigger} data-testid='content'>
          <SelectGroup>
            {UNITS.map((unit) => (
              <SelectItem key={unit.value} value={unit.value}>
                {unit.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

describe('select', () => {
  describe('Select()', () => {
    it('opens its list on a click on the trigger', async () => {
      const screen = await render(<Units />);
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
      await screen.getByRole('combobox', { name: 'Unit' }).click();
      await expect.element(screen.getByRole('option', { name: 'Week' })).toBeVisible();
    });

    it('picks a clicked item, shows its label and closes', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await render(<Units defaultValue='day' onValueChange={onValueChange} />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' });
      await expect.element(trigger).toHaveTextContent('Day');
      await trigger.click();
      await screen.getByRole('option', { name: 'Month' }).click();
      expect(onValueChange.mock.lastCall?.[0]).toBe('month');
      await expect.element(trigger).toHaveTextContent('Month');
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
    });

    it('shows the placeholder, muted, while no item is picked', async () => {
      const screen = await render(<Units placeholder='Pick a unit' />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' });
      await expect.element(trigger).toHaveTextContent('Pick a unit');
      await expect.element(trigger).toHaveAttribute('data-placeholder');
      await expect.element(trigger).toHaveStyle({ color: themeColor('--muted-foreground') });
    });

    it('is dimmed and does not open while disabled', async () => {
      const screen = await render(<Units defaultValue='day' disabled />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' });
      await expect.element(trigger).toHaveAttribute('data-disabled');
      expect(effectiveOpacity(trigger.element())).toBe(0.5);
      await trigger.click({ force: true });
      await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('SelectTrigger()', () => {
    it('is named by a label whose htmlFor is its id', async () => {
      const screen = await render(
        <div>
          <label htmlFor='unit'>Unit</label>
          <Select items={UNITS} defaultValue='day'>
            <SelectTrigger id='unit'>
              <SelectValue />
            </SelectTrigger>
          </Select>
        </div>,
      );
      await expect.element(screen.getByRole('combobox', { name: 'Unit' })).toBeVisible();
    });

    it('is 28 px tall', async () => {
      const screen = await render(<Units />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' }).element();
      expect(trigger.getBoundingClientRect().height).toBe(28);
    });

    it('is 24 px tall with size sm', async () => {
      const screen = await render(<Units size='sm' />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' }).element();
      expect(trigger.getBoundingClientRect().height).toBe(24);
    });

    it('takes a height of its caller over its size', async () => {
      const screen = await render(<Units size='sm' triggerClassName='h-9' />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' }).element();
      expect(trigger.getBoundingClientRect().height).toBe(36);
    });
  });

  describe('SelectContent()', () => {
    it('stands below its trigger, 4 px away, without alignItemWithTrigger', async () => {
      const screen = await render(<Units alignItemWithTrigger={false} triggerClassName='w-40' />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' });
      await trigger.click();
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The popup slides in and zooms, so its place settles when the animation
      // ends, within the half pixel to which its positioner rounds it.
      await expect
        .poll(() =>
          Math.abs(content.element().getBoundingClientRect().top - (triggerBox.bottom + 4)),
        )
        .toBeLessThanOrEqual(0.5);
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(160);
    });

    it('is at least 128 px wide', async () => {
      const screen = await render(<Units alignItemWithTrigger={false} triggerClassName='w-20' />);
      await screen.getByRole('combobox', { name: 'Unit' }).click();
      const content = screen.getByTestId('content');
      await expect.element(content).toBeVisible();
      await expect.poll(() => content.element().getBoundingClientRect().width).toBe(128);
    });

    it('animates as it opens below its trigger', async () => {
      const screen = await render(<Units alignItemWithTrigger={false} />);
      await screen.getByRole('combobox', { name: 'Unit' }).click();
      const content = screen.getByTestId('content');
      await expect.element(content).toHaveAttribute('data-side', 'bottom');
      expect(getComputedStyle(content.element()).animationName).not.toBe('none');
    });

    it('overlaps its trigger, without animating, with the picked item over its value', async () => {
      const screen = await render(<Units defaultValue='week' triggerClassName='w-40' />);
      const trigger = screen.getByRole('combobox', { name: 'Unit' });
      await trigger.click();
      const content = screen.getByTestId('content');
      await expect.element(content).toHaveAttribute('data-side', 'none');
      expect(getComputedStyle(content.element()).animationName).toBe('none');
      const picked = screen.getByRole('option', { name: 'Week' }).element();
      const triggerBox = trigger.element().getBoundingClientRect();
      await expect
        .poll(() => {
          const pickedBox = picked.getBoundingClientRect();
          return Math.abs(
            pickedBox.top + pickedBox.height / 2 - (triggerBox.top + triggerBox.height / 2),
          );
        })
        .toBeLessThanOrEqual(1);
    });

    it('scrolls its list, with an arrow at its bottom, when the items do not fit', async () => {
      const screen = await render(
        <div className='p-4'>
          <Select defaultValue='item 0'>
            <SelectTrigger aria-label='Item'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} data-testid='content'>
              <SelectGroup>
                {Array.from({ length: 80 }, (_unused, index) => (
                  <SelectItem key={index} value={`item ${index}`}>
                    {`Item ${index}`}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>,
      );
      await screen.getByRole('combobox', { name: 'Item' }).click();
      const list = screen.getByRole('listbox').element();
      await expect.poll(() => list.scrollHeight > list.clientHeight).toBe(true);
      const content = screen.getByTestId('content').element();
      expect(content.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
      // Base UI marks the arrow with data-visible while it shows it.
      await expect
        .poll(() =>
          content
            .querySelector('[data-slot=select-scroll-down-button]')
            ?.hasAttribute('data-visible'),
        )
        .toBe(true);
    });
  });

  describe('SelectItem()', () => {
    it('is picked with the arrow keys and Enter, on the accent background', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await render(
        <Units defaultValue='day' onValueChange={onValueChange} alignItemWithTrigger={false} />,
      );
      await screen.getByRole('combobox', { name: 'Unit' }).click();
      const day = screen.getByRole('option', { name: 'Day' });
      // The list takes the keys once the picked item has the focus.
      await expect.element(day).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      const week = screen.getByRole('option', { name: 'Week' });
      await expect.element(week).toHaveAttribute('data-highlighted');
      await expect.element(week).not.toHaveStyle({ backgroundColor: TRANSPARENT });
      await expect
        .element(screen.getByRole('option', { name: 'Month' }))
        .toHaveStyle({ backgroundColor: TRANSPARENT });
      await userEvent.keyboard('{Enter}');
      expect(onValueChange.mock.lastCall?.[0]).toBe('week');
    });

    it('shows a check mark while it is picked, with room for it', async () => {
      const screen = await render(<Units defaultValue='month' alignItemWithTrigger={false} />);
      await screen.getByRole('combobox', { name: 'Unit' }).click();
      const picked = screen.getByRole('option', { name: 'Month' });
      await expect.element(picked).toHaveAttribute('data-selected');
      expect(picked.element().querySelector('svg')).not.toBeNull();
      expect(screen.getByRole('option', { name: 'Day' }).element().querySelector('svg')).toBeNull();
      expect(getComputedStyle(picked.element()).paddingRight).toBe('28px');
    });

    it('is dimmed and not picked while disabled', async () => {
      const onValueChange = vi.fn<(value: string | null) => void>();
      const screen = await render(
        <Select defaultValue='day' onValueChange={onValueChange}>
          <SelectTrigger aria-label='Unit'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectItem value='day'>Day</SelectItem>
              <SelectItem value='week' disabled>
                Week
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>,
      );
      await screen.getByRole('combobox', { name: 'Unit' }).click();
      const week = screen.getByRole('option', { name: 'Week' });
      await expect.element(week).toHaveAttribute('data-disabled');
      expect(Number(getComputedStyle(week.element()).opacity)).toBe(0.5);
      await week.click({ force: true });
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe('SelectGroupLabel()', () => {
    it('names its group, beside a line between groups', async () => {
      const screen = await render(
        <Select defaultOpen>
          <SelectTrigger aria-label='Period'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectGroupLabel>Calendar</SelectGroupLabel>
              <SelectItem value='day'>Day</SelectItem>
            </SelectGroup>
            <SelectSeparator data-testid='separator' />
          </SelectContent>
        </Select>,
      );
      await expect.element(screen.getByRole('group', { name: 'Calendar' })).toBeVisible();
      await expect
        .poll(() => screen.getByTestId('separator').element().getBoundingClientRect().height)
        .toBe(1);
    });
  });
});
