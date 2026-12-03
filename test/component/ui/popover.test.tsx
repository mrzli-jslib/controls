import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '../../../src/ui/popover';

function Filters() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant='outline' />}>Filters</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Shown in the list.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}

// A popover whose popup stands by a box other than its trigger.
function Anchored() {
  const anchor = useRef<HTMLDivElement>(null);
  return (
    <div className='p-10'>
      <Popover open>
        <div ref={anchor} data-testid='anchor' className='ml-40 h-10 w-20'>
          Anchor
        </div>
        <PopoverContent anchor={anchor} align='start' className='w-auto'>
          Beside the anchor
        </PopoverContent>
      </Popover>
    </div>
  );
}

describe('popover', () => {
  describe('Popover()', () => {
    it('opens from its trigger, and closes on Esc', async () => {
      const screen = await render(<Filters />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      const popup = screen.getByRole('dialog', { name: 'Filters' });
      await expect.element(popup).toBeVisible();
      await userEvent.keyboard('{Escape}');
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('PopoverTrigger()', () => {
    it('says whether its popover is open', async () => {
      const screen = await render(<Filters />);
      const trigger = screen.getByRole('button', { name: 'Filters' });
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('PopoverContent()', () => {
    it('stands below its trigger', async () => {
      const screen = await render(<Filters />);
      const trigger = screen.getByRole('button', { name: 'Filters' });
      await trigger.click();
      const popup = screen.getByRole('dialog', { name: 'Filters' });
      await expect.element(popup).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The popup slides in, so its place settles when the animation ends.
      await expect
        .poll(() => popup.element().getBoundingClientRect().top)
        .toBeGreaterThanOrEqual(triggerBox.bottom);
    });

    it('stands by its anchor, aligned to its start', async () => {
      const screen = await render(<Anchored />);
      const popup = screen.getByText('Beside the anchor');
      await expect.element(popup).toBeVisible();
      const anchorBox = screen.getByTestId('anchor').element().getBoundingClientRect();
      await expect
        .poll(() => popup.element().getBoundingClientRect().left)
        .toBeCloseTo(anchorBox.left, 0);
      await expect
        .poll(() => popup.element().getBoundingClientRect().top)
        .toBeGreaterThanOrEqual(anchorBox.bottom);
    });
  });

  describe('PopoverHeader()', () => {
    it('holds the title and the description', async () => {
      const screen = await render(<Filters />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      const title = screen.getByText('Filters', { exact: true }).last();
      const header = title.element().parentElement;
      expect(header?.contains(screen.getByText('Shown in the list.').element())).toBe(true);
    });
  });

  describe('PopoverTitle()', () => {
    it('names the popover', async () => {
      const screen = await render(<Filters />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      await expect.element(screen.getByRole('dialog', { name: 'Filters' })).toBeVisible();
    });
  });

  describe('PopoverDescription()', () => {
    it('describes the popover', async () => {
      const screen = await render(<Filters />);
      await screen.getByRole('button', { name: 'Filters' }).click();
      const popup = screen.getByRole('dialog', { name: 'Filters' });
      await expect.element(popup).toHaveAccessibleDescription('Shown in the list.');
    });
  });
});
