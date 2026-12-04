import { Pencil, Trash2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { IconButton } from '../../src/icon-button';
import { movePointerAway } from './move-pointer-away';
import { themeColor } from './theme-color';

describe('icon-button', () => {
  describe('IconButton()', () => {
    it('is named by its title, which is also its tooltip', async () => {
      const screen = await render(<IconButton title='Rename the list' icon={<Pencil />} />);
      const button = screen.getByRole('button', { name: 'Rename the list' });
      await expect.element(button).toHaveAttribute('title', 'Rename the list');
    });

    it('is named by its label when it has one', async () => {
      const screen = await render(
        <IconButton title='Rename the list (R)' label='Rename' icon={<Pencil />} />,
      );
      const button = screen.getByRole('button', { name: 'Rename', exact: true });
      await expect.element(button).toHaveAttribute('title', 'Rename the list (R)');
    });

    it('shows only its icon, in a square as tall as an input', async () => {
      const screen = await render(
        <IconButton title='Rename' icon={<Pencil data-testid='icon' />} />,
      );
      const button = screen.getByRole('button', { name: 'Rename' });
      await expect.element(screen.getByTestId('icon')).toBeVisible();
      await expect.element(button).toHaveStyle({ width: '28px', height: '28px' });
    });

    it('takes a smaller square size', async () => {
      const screen = await render(<IconButton title='Rename' size='icon-sm' icon={<Pencil />} />);
      await expect
        .element(screen.getByRole('button', { name: 'Rename' }))
        .toHaveStyle({ width: '24px', height: '24px' });
    });

    it('is outlined unless variant says otherwise', async () => {
      const screen = await render(
        <>
          <IconButton title='Outlined' icon={<Pencil />} />
          <IconButton title='Ghost' variant='ghost' icon={<Pencil />} />
        </>,
      );
      const outlined = screen.getByRole('button', { name: 'Outlined' }).element();
      const ghost = screen.getByRole('button', { name: 'Ghost' }).element();
      expect(getComputedStyle(outlined).borderColor).not.toBe(getComputedStyle(ghost).borderColor);
    });

    it('turns the destructive color under the pointer when it is a danger', async () => {
      await movePointerAway();
      const screen = await render(
        <>
          <IconButton title='Delete' icon={<Trash2 />} danger />
          <IconButton title='Rename' icon={<Pencil />} />
        </>,
      );
      const danger = screen.getByRole('button', { name: 'Delete' });
      const plain = screen.getByRole('button', { name: 'Rename' });
      await expect.element(danger).not.toHaveStyle({ color: themeColor('--destructive') });
      // The color eases in, so it is the hover color once the transition ends.
      await danger.hover();
      await expect.element(danger).toHaveStyle({ color: themeColor('--destructive') });
      await plain.hover();
      await expect.element(plain).toHaveStyle({ color: themeColor('--foreground') });
    });

    it('calls onClick on a click', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <IconButton title='Rename' icon={<Pencil />} onClick={onClick} />,
      );
      await screen.getByRole('button', { name: 'Rename' }).click();
      expect(onClick).toHaveBeenCalledOnce();
    });
  });
});
