import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Heading } from '../../src/heading';

describe('heading', () => {
  describe('Heading()', () => {
    it('is a heading of the second level', async () => {
      const screen = await render(<Heading>Watch list</Heading>);
      await expect
        .element(screen.getByRole('heading', { name: 'Watch list', level: 2 }))
        .toBeVisible();
    });

    it('shows its title under the pointer', async () => {
      const screen = await render(<Heading title='12 undecided of 40'>12/40</Heading>);
      await expect
        .element(screen.getByRole('heading', { name: '12/40' }))
        .toHaveAttribute('title', '12 undecided of 40');
    });

    it("has no margin of its own, and takes the caller's", async () => {
      const screen = await render(
        <>
          <Heading>Plain</Heading>
          <Heading className='mb-2'>Spaced</Heading>
        </>,
      );
      await expect
        .element(screen.getByRole('heading', { name: 'Plain' }))
        .toHaveStyle({ margin: '0px' });
      await expect
        .element(screen.getByRole('heading', { name: 'Spaced' }))
        .toHaveStyle({ marginBottom: '8px' });
    });
  });
});
