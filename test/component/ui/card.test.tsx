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

// A transparent image of 1 by 1 px.
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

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

    it('rounds the top of a first image and the bottom of a last one, and has no padding above it', async () => {
      const screen = await render(
        <div className='[--radius:10px]'>
          <Card data-testid='card'>
            <img alt='Top' src={PIXEL} className='h-10' />
            <CardContent>A</CardContent>
            <img alt='Bottom' src={PIXEL} className='h-10' />
          </Card>
        </div>,
      );
      const top = getComputedStyle(screen.getByAltText('Top').element());
      const bottom = getComputedStyle(screen.getByAltText('Bottom').element());
      expect(top.borderTopLeftRadius).toBe('10px');
      expect(top.borderBottomLeftRadius).toBe('0px');
      expect(bottom.borderBottomRightRadius).toBe('10px');
      expect(getComputedStyle(screen.getByTestId('card').element()).paddingTop).toBe('0px');
    });

    it("takes a caller's corners on its images over its own", async () => {
      const screen = await render(
        <div className='[--radius:10px]'>
          <Card>
            <img alt='Top' src={PIXEL} className='h-10 rounded-none' />
            <CardContent>A</CardContent>
            <img alt='Bottom' src={PIXEL} className='h-10 rounded-none' />
          </Card>
        </div>,
      );
      expect(getComputedStyle(screen.getByAltText('Top').element()).borderTopLeftRadius).toBe(
        '0px',
      );
      expect(
        getComputedStyle(screen.getByAltText('Bottom').element()).borderBottomRightRadius,
      ).toBe('0px');
    });

    it("takes a caller's padding over its own above a first image", async () => {
      const screen = await render(
        <Card data-testid='card' className='pt-2'>
          <img alt='Top' src={PIXEL} className='h-10' />
          <CardContent>A</CardContent>
        </Card>,
      );
      expect(getComputedStyle(screen.getByTestId('card').element()).paddingTop).toBe('8px');
    });

    it('pads a card in a card above its first child, though the outer one has an image first', async () => {
      const screen = await render(
        <Card>
          <img alt='Top' src={PIXEL} className='h-10' />
          <Card data-testid='inner'>
            <CardContent>A</CardContent>
          </Card>
        </Card>,
      );
      expect(getComputedStyle(screen.getByTestId('inner').element()).paddingTop).toBe('16px');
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
