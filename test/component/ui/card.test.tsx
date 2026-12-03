import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../../src/ui/card';

function Watchlist() {
  return (
    <Card data-testid='card'>
      <CardHeader data-testid='header'>
        <CardTitle>Watchlist</CardTitle>
        <CardDescription>The symbols you follow.</CardDescription>
        <CardAction data-testid='action'>Add</CardAction>
      </CardHeader>
      <CardContent>AAPL, MSFT</CardContent>
      <CardFooter>12 symbols</CardFooter>
    </Card>
  );
}

describe('card', () => {
  describe('Card()', () => {
    it('shows its parts in order', async () => {
      const screen = await render(<Watchlist />);
      const text = screen.getByTestId('card').element().textContent;
      expect(text).toBe('WatchlistThe symbols you follow.AddAAPL, MSFT12 symbols');
    });

    it('is padded by 16 px, or 12 px when small', async () => {
      const screen = await render(
        <>
          <Card data-testid='default'>
            <CardContent>A</CardContent>
          </Card>
          <Card data-testid='small' size='sm'>
            <CardContent>A</CardContent>
          </Card>
        </>,
      );
      expect(getComputedStyle(screen.getByTestId('default').element()).paddingTop).toBe('16px');
      expect(getComputedStyle(screen.getByTestId('small').element()).paddingTop).toBe('12px');
    });
  });

  describe('theme', () => {
    it('gives the card its color from the theme', async () => {
      const screen = await render(<Watchlist />);
      const card = getComputedStyle(screen.getByTestId('card').element());
      expect(card.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    });
  });

  describe('CardHeader()', () => {
    it('puts the action at the end of the title and the description', async () => {
      const screen = await render(<Watchlist />);
      const title = screen.getByText('Watchlist').element().getBoundingClientRect();
      const action = screen.getByTestId('action').element().getBoundingClientRect();
      expect(action.left).toBeGreaterThanOrEqual(title.right);
      expect(action.top).toBeLessThanOrEqual(title.bottom);
    });
  });

  describe('CardTitle()', () => {
    it('is medium weight', async () => {
      const screen = await render(<Watchlist />);
      expect(getComputedStyle(screen.getByText('Watchlist').element()).fontWeight).toBe('500');
    });
  });

  describe('CardFooter()', () => {
    it('is a row', async () => {
      const screen = await render(<Watchlist />);
      expect(getComputedStyle(screen.getByText('12 symbols').element()).display).toBe('flex');
    });
  });
});
