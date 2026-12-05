import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { HoverCard, HoverCardContent, HoverCardTrigger } from '../../../src/ui/hover-card';
import { movePointerAway } from '../move-pointer-away';

interface SymbolCardProps {
  readonly side?: 'top' | 'bottom';
  readonly className?: string;
}

// A link that previews its symbol at once.
function SymbolCard({ side, className }: SymbolCardProps) {
  return (
    <div className='p-20'>
      <HoverCard>
        <HoverCardTrigger href='#aapl' delay={0} closeDelay={0}>
          AAPL
        </HoverCardTrigger>
        <HoverCardContent side={side} className={className} data-testid='card'>
          Apple Inc., on the Nasdaq.
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

describe('hover-card', () => {
  describe('HoverCard()', () => {
    it('shows its content while the pointer rests on its trigger', async () => {
      await movePointerAway();
      const screen = await render(<SymbolCard />);
      await expect.element(screen.getByText('Apple Inc., on the Nasdaq.')).not.toBeInTheDocument();
      await userEvent.hover(screen.getByRole('link', { name: 'AAPL' }));
      await expect.element(screen.getByText('Apple Inc., on the Nasdaq.')).toBeVisible();
    });

    it('hides its content once the pointer leaves its trigger', async () => {
      const screen = await render(<SymbolCard />);
      await userEvent.hover(screen.getByRole('link', { name: 'AAPL' }));
      await expect.element(screen.getByText('Apple Inc., on the Nasdaq.')).toBeVisible();
      await userEvent.unhover(screen.getByRole('link', { name: 'AAPL' }));
      await expect.element(screen.getByText('Apple Inc., on the Nasdaq.')).not.toBeInTheDocument();
    });

    it('shows its content while its trigger has the focus', async () => {
      await movePointerAway();
      const screen = await render(<SymbolCard />);
      await userEvent.tab();
      await expect.element(screen.getByRole('link', { name: 'AAPL' })).toHaveFocus();
      await expect.element(screen.getByText('Apple Inc., on the Nasdaq.')).toBeVisible();
    });

    it('opens and closes as open says', async () => {
      const content = (
        <HoverCardContent data-testid='card'>Apple Inc., on the Nasdaq.</HoverCardContent>
      );
      const screen = await render(
        <HoverCard open>
          <HoverCardTrigger href='#aapl'>AAPL</HoverCardTrigger>
          {content}
        </HoverCard>,
      );
      await expect.element(screen.getByTestId('card')).toBeVisible();
      await screen.rerender(
        <HoverCard open={false}>
          <HoverCardTrigger href='#aapl'>AAPL</HoverCardTrigger>
          {content}
        </HoverCard>,
      );
      await expect.element(screen.getByTestId('card')).not.toBeInTheDocument();
    });
  });

  describe('HoverCardTrigger()', () => {
    it('is a link to its href', async () => {
      const screen = await render(<SymbolCard />);
      await expect
        .element(screen.getByRole('link', { name: 'AAPL' }))
        .toHaveAttribute('href', '#aapl');
    });
  });

  describe('HoverCardContent()', () => {
    it('stands below its trigger, 288 px wide, with side left out', async () => {
      const screen = await render(<SymbolCard />);
      const trigger = screen.getByRole('link', { name: 'AAPL' });
      await userEvent.hover(trigger);
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The card slides in and zooms, so its place settles when the animation
      // ends, within the half pixel to which its positioner rounds it.
      await expect
        .poll(() => Math.abs(card.element().getBoundingClientRect().top - (triggerBox.bottom + 4)))
        .toBeLessThanOrEqual(0.5);
      await expect.poll(() => card.element().getBoundingClientRect().width).toBe(288);
    });

    it('stands above its trigger with side top', async () => {
      const screen = await render(<SymbolCard side='top' />);
      const trigger = screen.getByRole('link', { name: 'AAPL' });
      await userEvent.hover(trigger);
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      await expect
        .poll(() => Math.abs(card.element().getBoundingClientRect().bottom - (triggerBox.top - 4)))
        .toBeLessThanOrEqual(0.5);
    });

    it('takes a width of its caller', async () => {
      const screen = await render(<SymbolCard className='w-40' />);
      await userEvent.hover(screen.getByRole('link', { name: 'AAPL' }));
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      await expect.poll(() => card.element().getBoundingClientRect().width).toBe(160);
    });

    it('has a padding of 8 px', async () => {
      const screen = await render(<SymbolCard />);
      await userEvent.hover(screen.getByRole('link', { name: 'AAPL' }));
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      expect(getComputedStyle(card.element()).padding).toBe('8px');
    });
  });
});
