import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../../src/ui/accordion';
import { themeColor } from '../theme-color';

interface QuestionsProps {
  readonly multiple?: boolean;
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: string[]) => void;
  readonly disabledHours?: boolean;
}

function Questions({ multiple, defaultValue, onValueChange, disabledHours }: QuestionsProps) {
  return (
    <Accordion
      multiple={multiple}
      defaultValue={defaultValue === undefined ? undefined : [...defaultValue]}
      onValueChange={onValueChange}
      data-testid='accordion'
    >
      <AccordionItem value='fees' data-testid='fees'>
        <AccordionTrigger>What are the fees?</AccordionTrigger>
        <AccordionContent className='italic' data-testid='fees-panel'>
          None for a limit order.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value='hours' disabled={disabledHours} data-testid='hours'>
        <AccordionTrigger>When does it trade?</AccordionTrigger>
        <AccordionContent>From 9:30 to 16:00.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe('accordion', () => {
  describe('Accordion()', () => {
    it('shows an item content when its trigger is clicked, and hides it on the next click', async () => {
      const screen = await render(<Questions />);
      const trigger = screen.getByRole('button', { name: 'What are the fees?' });
      await expect.element(screen.getByText('None for a limit order.')).not.toBeInTheDocument();
      await trigger.click();
      await expect.element(screen.getByText('None for a limit order.')).toBeVisible();
      await trigger.click();
      await expect.element(screen.getByText('None for a limit order.')).not.toBeInTheDocument();
    });

    it('keeps one item open at a time', async () => {
      const screen = await render(<Questions />);
      await screen.getByRole('button', { name: 'What are the fees?' }).click();
      await screen.getByRole('button', { name: 'When does it trade?' }).click();
      await expect.element(screen.getByText('From 9:30 to 16:00.')).toBeVisible();
      await expect.element(screen.getByText('None for a limit order.')).not.toBeInTheDocument();
    });

    it('keeps several items open with multiple', async () => {
      const screen = await render(<Questions multiple />);
      await screen.getByRole('button', { name: 'What are the fees?' }).click();
      await screen.getByRole('button', { name: 'When does it trade?' }).click();
      await expect.element(screen.getByText('From 9:30 to 16:00.')).toBeVisible();
      await expect.element(screen.getByText('None for a limit order.')).toBeVisible();
    });

    it('opens the items of defaultValue from the start', async () => {
      const screen = await render(<Questions defaultValue={['hours']} />);
      await expect.element(screen.getByText('From 9:30 to 16:00.')).toBeVisible();
    });

    it('calls onValueChange with the values of the open items', async () => {
      const onValueChange = vi.fn<(value: string[]) => void>();
      const screen = await render(<Questions onValueChange={onValueChange} />);
      await screen.getByRole('button', { name: 'When does it trade?' }).click();
      expect(onValueChange.mock.calls[0]?.[0]).toEqual(['hours']);
    });

    it('has a border in the theme color', async () => {
      const screen = await render(<Questions />);
      const style = getComputedStyle(screen.getByTestId('accordion').element());
      expect(style.borderTopWidth).toBe('1px');
      expect(style.borderTopColor).toBe(themeColor('--border'));
    });
  });

  describe('AccordionItem()', () => {
    it('has a border in the theme color below it, unless it is the last', async () => {
      const screen = await render(<Questions />);
      const fees = getComputedStyle(screen.getByTestId('fees').element());
      const hours = getComputedStyle(screen.getByTestId('hours').element());
      expect(fees.borderBottomWidth).toBe('1px');
      expect(fees.borderBottomColor).toBe(themeColor('--border'));
      expect(hours.borderBottomWidth).toBe('0px');
    });

    it('ignores its trigger while it is disabled, and dims it', async () => {
      const screen = await render(<Questions disabledHours />);
      const trigger = screen.getByRole('button', { name: 'When does it trade?' });
      expect(getComputedStyle(trigger.element()).opacity).toBe('0.5');
      await trigger.click({ force: true });
      await expect.element(screen.getByText('From 9:30 to 16:00.')).not.toBeInTheDocument();
    });
  });

  describe('AccordionTrigger()', () => {
    it('says whether its content is shown', async () => {
      const screen = await render(<Questions />);
      const trigger = screen.getByRole('button', { name: 'What are the fees?' });
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    });

    it('shows a chevron down while its content is hidden, and up while it is shown', async () => {
      const screen = await render(<Questions />);
      const trigger = screen.getByRole('button', { name: 'What are the fees?' });
      const [down, up] = trigger.element().querySelectorAll('svg');
      if (down === undefined || up === undefined) {
        throw new Error('no chevrons');
      }
      expect(down.classList.contains('lucide-chevron-down')).toBe(true);
      expect(up.classList.contains('lucide-chevron-up')).toBe(true);
      expect(getComputedStyle(down).display).not.toBe('none');
      expect(getComputedStyle(up).display).toBe('none');
      await trigger.click();
      await expect.poll(() => getComputedStyle(down).display).toBe('none');
      expect(getComputedStyle(up).display).not.toBe('none');
    });

    it('shows a ring in the theme color inside its border while it has the keyboard focus', async () => {
      const screen = await render(<Questions />);
      await userEvent.tab();
      const trigger = screen.getByRole('button', { name: 'What are the fees?' });
      await expect.element(trigger).toHaveFocus();
      // Its colors change in a transition.
      await expect
        .poll(() => getComputedStyle(trigger.element()).borderTopColor)
        .toBe(themeColor('--ring'));
      // The accordion clips what stands outside its box, so the ring is drawn
      // inside.
      expect(getComputedStyle(trigger.element()).boxShadow).toContain('inset');
    });
  });

  describe('AccordionContent()', () => {
    it('grows to the height of its content as it opens, in a transition of its height', async () => {
      const screen = await render(<Questions />);
      const trigger = screen.getByRole('button', { name: 'What are the fees?' });
      const heights: number[] = [];
      let sampling = true;
      // The panel's height at each frame, from the click until the transition
      // has ended.
      const sample = () => {
        const panel = document.querySelector('[data-slot="accordion-content"]');
        if (panel !== null) {
          heights.push(panel.getBoundingClientRect().height);
        }
        if (sampling) {
          requestAnimationFrame(sample);
        }
      };
      requestAnimationFrame(sample);
      const panel = screen.getByTestId('fees-panel');
      try {
        await trigger.click();
        expect(getComputedStyle(panel.element()).transitionProperty).toBe('height');
        const inner = panel.element().firstElementChild;
        expect(inner).not.toBeNull();
        await expect
          .poll(() => panel.element().getBoundingClientRect().height)
          .toBe(inner?.getBoundingClientRect().height);
        await new Promise((resolve) => setTimeout(resolve, 100));
      } finally {
        sampling = false;
      }
      const full = panel.element().getBoundingClientRect().height;
      expect(full).toBeGreaterThan(0);
      expect(Math.min(...heights)).toBeLessThan(full);
    });

    it('gives its className to the box inside it, with a padding of 8 px below', async () => {
      const screen = await render(<Questions defaultValue={['fees']} />);
      const inner = screen.getByText('None for a limit order.').element();
      expect(inner.classList.contains('italic')).toBe(true);
      expect(getComputedStyle(inner).paddingBottom).toBe('8px');
    });
  });
});
