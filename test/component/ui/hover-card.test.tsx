import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { HoverCard, HoverCardContent, HoverCardTrigger } from '../../../src/ui/hover-card';

interface FruitCardProps {
  readonly side?: 'top' | 'bottom';
  readonly className?: string;
}

// A link that previews its fruit at once.
function FruitCard({ side, className }: FruitCardProps) {
  return (
    <div className='p-20'>
      <HoverCard>
        <HoverCardTrigger href='#apple' delay={0} closeDelay={0}>
          Apple
        </HoverCardTrigger>
        <HoverCardContent side={side} className={className} data-testid='card'>
          A round fruit that grows on trees.
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}

describe('hover-card', () => {
  describe('HoverCard()', () => {
    it('shows its content while the pointer rests on its trigger', async () => {
      const screen = await render(<FruitCard />);
      await expect
        .element(screen.getByText('A round fruit that grows on trees.'))
        .not.toBeInTheDocument();
      await userEvent.hover(screen.getByRole('link', { name: 'Apple' }));
      await expect.element(screen.getByText('A round fruit that grows on trees.')).toBeVisible();
    });

    it('hides its content once the pointer leaves its trigger', async () => {
      const screen = await render(<FruitCard />);
      await userEvent.hover(screen.getByRole('link', { name: 'Apple' }));
      await expect.element(screen.getByText('A round fruit that grows on trees.')).toBeVisible();
      await userEvent.unhover(screen.getByRole('link', { name: 'Apple' }));
      await expect
        .element(screen.getByText('A round fruit that grows on trees.'))
        .not.toBeInTheDocument();
    });

    it('shows its content while its trigger has the focus', async () => {
      const screen = await render(<FruitCard />);
      await userEvent.tab();
      await expect.element(screen.getByRole('link', { name: 'Apple' })).toHaveFocus();
      await expect.element(screen.getByText('A round fruit that grows on trees.')).toBeVisible();
    });

    it('opens and closes as open says', async () => {
      const content = (
        <HoverCardContent data-testid='card'>A round fruit that grows on trees.</HoverCardContent>
      );
      const screen = await render(
        <HoverCard open>
          <HoverCardTrigger href='#apple'>Apple</HoverCardTrigger>
          {content}
        </HoverCard>,
      );
      await expect.element(screen.getByTestId('card')).toBeVisible();
      await screen.rerender(
        <HoverCard open={false}>
          <HoverCardTrigger href='#apple'>Apple</HoverCardTrigger>
          {content}
        </HoverCard>,
      );
      await expect.element(screen.getByTestId('card')).not.toBeInTheDocument();
    });
  });

  describe('HoverCardTrigger()', () => {
    it('is a link to its href', async () => {
      const screen = await render(<FruitCard />);
      await expect
        .element(screen.getByRole('link', { name: 'Apple' }))
        .toHaveAttribute('href', '#apple');
    });
  });

  describe('HoverCardContent()', () => {
    it('stands below its trigger, 288 px wide, with side left out', async () => {
      const screen = await render(<FruitCard />);
      const trigger = screen.getByRole('link', { name: 'Apple' });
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
      const screen = await render(<FruitCard side='top' />);
      const trigger = screen.getByRole('link', { name: 'Apple' });
      await userEvent.hover(trigger);
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      await expect
        .poll(() => Math.abs(card.element().getBoundingClientRect().bottom - (triggerBox.top - 4)))
        .toBeLessThanOrEqual(0.5);
    });

    it('takes a width of its caller', async () => {
      const screen = await render(<FruitCard className='w-40' />);
      await userEvent.hover(screen.getByRole('link', { name: 'Apple' }));
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      await expect.poll(() => card.element().getBoundingClientRect().width).toBe(160);
    });

    it('has a padding of 8 px', async () => {
      const screen = await render(<FruitCard />);
      await userEvent.hover(screen.getByRole('link', { name: 'Apple' }));
      const card = screen.getByTestId('card');
      await expect.element(card).toBeVisible();
      expect(getComputedStyle(card.element()).padding).toBe('8px');
    });
  });
});
