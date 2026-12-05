import { Calendar } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Marker, MarkerContent, MarkerIcon } from '../../../src/ui/marker';
import type { MarkerVariant } from '../../../src/ui/marker-variants';

describe('marker', () => {
  describe('Marker()', () => {
    it('shows its icon and its content in a row, in the muted color', async () => {
      const screen = await render(
        <Marker data-testid='marker'>
          <MarkerIcon data-testid='icon'>
            <Calendar />
          </MarkerIcon>
          <MarkerContent>Yesterday</MarkerContent>
        </Marker>,
      );
      const icon = screen.getByTestId('icon').element().getBoundingClientRect();
      const content = screen.getByText('Yesterday').element().getBoundingClientRect();
      expect(icon.right).toBeLessThanOrEqual(content.left);
      expect(content.left - icon.right).toBe(8);
      expect(getComputedStyle(screen.getByTestId('marker').element()).color).toBe(
        getComputedStyle(screen.getByText('Yesterday').element()).color,
      );
    });

    it('sets its slot and look as data attributes, with the look default when left out', async () => {
      const screen = await render(
        <>
          <Marker data-testid='plain' />
          <Marker data-testid='set' variant='border' />
        </>,
      );
      const plain = screen.getByTestId('plain').element().dataset;
      const set = screen.getByTestId('set').element().dataset;
      expect([plain['slot'], plain['variant']]).toEqual(['marker', 'default']);
      expect([set['slot'], set['variant']]).toEqual(['marker', 'border']);
    });

    describe('looks', () => {
      interface Example {
        readonly description: string;
        readonly variant: MarkerVariant;
        readonly lines: number;
        readonly borderBottom: string;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'has no line in the default look',
          variant: 'default',
          lines: 0,
          borderBottom: '0px',
        },
        {
          description: 'has a line at each side of its content in the separator look',
          variant: 'separator',
          lines: 2,
          borderBottom: '0px',
        },
        {
          description: 'has a line below it in the border look',
          variant: 'border',
          lines: 0,
          borderBottom: '1px',
        },
      ];
      for (const { description, variant, lines, borderBottom } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Marker variant={variant} data-testid='marker'>
              <MarkerContent>Yesterday</MarkerContent>
            </Marker>,
          );
          const marker = screen.getByTestId('marker').element();
          const before = getComputedStyle(marker, '::before');
          const after = getComputedStyle(marker, '::after');
          const drawn = [before, after].filter((style) => style.content !== 'none');
          expect(drawn).toHaveLength(lines);
          expect(getComputedStyle(marker).borderBottomWidth).toBe(borderBottom);
        });
      }
    });

    it('stands its content between two lines of the same length in the separator look', async () => {
      const screen = await render(
        <div style={{ width: 300 }}>
          <Marker variant='separator' data-testid='marker'>
            <MarkerContent>Yesterday</MarkerContent>
          </Marker>
        </div>,
      );
      const marker = screen.getByTestId('marker').element().getBoundingClientRect();
      const content = screen.getByText('Yesterday').element().getBoundingClientRect();
      expect(content.left - marker.left).toBeCloseTo(marker.right - content.right, 0);
      expect(content.left - marker.left).toBeGreaterThan(20);
    });

    it('is a link that its render prop makes, which is underlined', async () => {
      const screen = await render(
        // The link's text is the marker's children, which the rule cannot see.
        // oxlint-disable-next-line jsx-a11y/control-has-associated-label
        <Marker render={<a href='#earlier' />}>
          <MarkerContent>Show earlier messages</MarkerContent>
        </Marker>,
      );
      const link = screen.getByRole('link', { name: 'Show earlier messages' }).element();
      expect(link.dataset['slot']).toBe('marker');
      expect(getComputedStyle(link).textDecorationLine).toBe('underline');
    });

    it('takes a decoration of its caller over the one of a link', async () => {
      const screen = await render(
        // The link's text is the marker's children, which the rule cannot see.
        // oxlint-disable-next-line jsx-a11y/control-has-associated-label
        <Marker render={<a href='#earlier' />} className='no-underline'>
          <MarkerContent>Show earlier messages</MarkerContent>
        </Marker>,
      );
      const link = screen.getByRole('link', { name: 'Show earlier messages' }).element();
      expect(getComputedStyle(link).textDecorationLine).toBe('none');
    });

    it('is not underlined while it is not a link', async () => {
      const screen = await render(
        <Marker data-testid='marker'>
          <MarkerContent>Yesterday</MarkerContent>
        </Marker>,
      );
      expect(getComputedStyle(screen.getByTestId('marker').element()).textDecorationLine).toBe(
        'none',
      );
    });

    it('takes a gap of its caller over its own', async () => {
      const screen = await render(
        <Marker className='gap-4'>
          <MarkerIcon data-testid='icon' />
          <MarkerContent>Yesterday</MarkerContent>
        </Marker>,
      );
      const icon = screen.getByTestId('icon').element().getBoundingClientRect();
      const content = screen.getByText('Yesterday').element().getBoundingClientRect();
      expect(content.left - icon.right).toBe(16);
    });

    it('throws for a look that is none of the list', async () => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const variant = 'huge' as unknown as MarkerVariant;
      const message = `'options.variant' must be one of default, separator, border, got "huge"`;
      const call = async () => {
        await render(<Marker variant={variant}>Yesterday</Marker>);
      };
      await expect(call()).rejects.toThrow(new Error(message));
    });
  });

  describe('MarkerIcon()', () => {
    it('is 14 px wide, hidden from assistive technology, and sizes its icon alike', async () => {
      const screen = await render(
        <Marker>
          <MarkerIcon data-testid='icon'>
            <Calendar data-testid='svg' />
          </MarkerIcon>
        </Marker>,
      );
      const icon = screen.getByTestId('icon').element();
      expect(icon.getAttribute('aria-hidden')).toBe('true');
      expect(icon.getBoundingClientRect().width).toBe(14);
      expect(screen.getByTestId('svg').element().getBoundingClientRect().width).toBe(14);
    });
  });

  describe('MarkerContent()', () => {
    it('takes the width of its text in the separator look, and the free width otherwise', async () => {
      const screen = await render(
        <div style={{ width: 300 }}>
          <Marker variant='separator'>
            <MarkerContent data-testid='separator'>Yesterday</MarkerContent>
          </Marker>
          <Marker>
            <MarkerContent data-testid='default'>Yesterday</MarkerContent>
          </Marker>
        </div>,
      );
      const width = (testId: string): number =>
        screen.getByTestId(testId).element().getBoundingClientRect().width;
      expect(width('separator')).toBeLessThan(100);
      expect(getComputedStyle(screen.getByTestId('separator').element()).textAlign).toBe('center');
      expect(getComputedStyle(screen.getByTestId('default').element()).textAlign).not.toBe(
        'center',
      );
    });

    it('underlines a link in it', async () => {
      const screen = await render(
        <Marker>
          <MarkerContent>
            Read <a href='#more'>more</a>
          </MarkerContent>
        </Marker>,
      );
      expect(
        getComputedStyle(screen.getByRole('link', { name: 'more' }).element()).textDecorationLine,
      ).toBe('underline');
    });

    it('takes the decoration of a link in it from the class of the link over its own', async () => {
      const screen = await render(
        <Marker>
          <MarkerContent>
            Read{' '}
            <a href='#more' className='no-underline'>
              more
            </a>
          </MarkerContent>
        </Marker>,
      );
      expect(
        getComputedStyle(screen.getByRole('link', { name: 'more' }).element()).textDecorationLine,
      ).toBe('none');
    });

    it('takes a text alignment of its caller over the one of its look', async () => {
      const screen = await render(
        <Marker variant='separator'>
          <MarkerContent className='text-right'>Yesterday</MarkerContent>
        </Marker>,
      );
      expect(getComputedStyle(screen.getByText('Yesterday').element()).textAlign).toBe('right');
    });
  });
});
