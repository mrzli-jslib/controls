import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Badge } from '../../../src/ui/badge';
import type { BadgeVariant } from '../../../src/ui/badge-variants';

describe('badge', () => {
  describe('Badge()', () => {
    it('renders a <span> with its text', async () => {
      const screen = await render(<Badge>Beta</Badge>);
      const badge = screen.getByText('Beta').element();
      expect(badge.tagName).toBe('SPAN');
      expect(badge.dataset['slot']).toBe('badge');
    });

    it('is 20 px tall', async () => {
      const screen = await render(<Badge>Beta</Badge>);
      expect(screen.getByText('Beta').element().getBoundingClientRect().height).toBe(20);
    });

    it('is rendered as the element of render, keeping its look', async () => {
      const screen = await render(
        // The link's text is the badge's children, which the rule cannot see.
        // oxlint-disable-next-line jsx-a11y/control-has-associated-label
        <Badge variant='outline' render={<a href='/changes' />}>
          What is new
        </Badge>,
      );
      const link = screen.getByRole('link', { name: 'What is new' });
      await expect.element(link).toHaveAttribute('href', '/changes');
      expect(link.element().classList.contains('text-foreground')).toBe(true);
    });

    it('lets a class of className win over its own', async () => {
      const screen = await render(<Badge className='h-8'>Beta</Badge>);
      expect(screen.getByText('Beta').element().getBoundingClientRect().height).toBe(32);
    });

    it('throws for a look that is none of the list', async () => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const variant = 'huge' as unknown as BadgeVariant;
      const message = `'options.variant' must be one of default, secondary, destructive, outline, ghost, link, got "huge"`;
      const call = async () => {
        await render(<Badge variant={variant}>Beta</Badge>);
      };
      await expect(call()).rejects.toThrow(new Error(message));
    });
  });
});
