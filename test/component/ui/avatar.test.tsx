import { Plus } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '../../../src/ui/avatar';
import type { AvatarSize } from '../../../src/ui/avatar-sizes';

// A 1 px image that loads at once.
const IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';

describe('avatar', () => {
  describe('Avatar()', () => {
    it('shows its fallback when it has no image', async () => {
      const screen = await render(
        <Avatar>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>,
      );
      await expect.element(screen.getByText('AL')).toBeVisible();
    });

    it('shows its image, not its fallback, once the image has loaded', async () => {
      const screen = await render(
        <Avatar>
          <AvatarImage src={IMAGE} alt='Ada' />
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>,
      );
      await expect.element(screen.getByRole('img', { name: 'Ada' })).toBeVisible();
      await expect.element(screen.getByText('AL')).not.toBeInTheDocument();
    });

    it('shows its fallback when its image fails to load', async () => {
      const screen = await render(
        <Avatar>
          <AvatarImage src='data:image/png;base64,not-an-image' alt='Ada' />
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>,
      );
      await expect.element(screen.getByText('AL')).toBeVisible();
      await expect.element(screen.getByRole('img', { name: 'Ada' })).not.toBeInTheDocument();
    });

    describe('sizes', () => {
      interface Example {
        readonly description: string;
        readonly size: AvatarSize | undefined;
        readonly expected: number;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'is 32 px wide with the size left out', size: undefined, expected: 32 },
        { description: 'is 32 px wide with the default size', size: 'default', expected: 32 },
        { description: 'is 24 px wide with the sm size', size: 'sm', expected: 24 },
        { description: 'is 40 px wide with the lg size', size: 'lg', expected: 40 },
      ];
      for (const { description, size, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Avatar size={size} data-testid='avatar'>
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>,
          );
          const avatar = screen.getByTestId('avatar').element();
          expect(avatar.dataset['size']).toBe(size ?? 'default');
          expect(avatar.getBoundingClientRect().width).toBe(expected);
          expect(avatar.getBoundingClientRect().height).toBe(expected);
        });
      }
    });

    describe('a size of its caller', () => {
      interface Example {
        readonly description: string;
        readonly size: AvatarSize;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'wins over the default size', size: 'default' },
        { description: 'wins over the sm size', size: 'sm' },
        { description: 'wins over the lg size', size: 'lg' },
      ];
      for (const { description, size } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Avatar size={size} className='size-12' data-testid='avatar'>
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>,
          );
          expect(screen.getByTestId('avatar').element().getBoundingClientRect().width).toBe(48);
        });
      }
    });

    it('has the fallback fill the avatar, on the muted background', async () => {
      const screen = await render(
        <Avatar data-testid='avatar'>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>,
      );
      const fallback = screen.getByText('AL').element();
      expect(fallback.getBoundingClientRect().width).toBe(32);
      expect(getComputedStyle(fallback).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    });
  });

  describe('AvatarFallback()', () => {
    it('has text of 14 px, and of 12 px in a small avatar', async () => {
      const screen = await render(
        <div>
          <Avatar size='lg'>
            <AvatarFallback>LG</AvatarFallback>
          </Avatar>
          <Avatar size='sm'>
            <AvatarFallback>SM</AvatarFallback>
          </Avatar>
        </div>,
      );
      expect(getComputedStyle(screen.getByText('LG').element()).fontSize).toBe('14px');
      expect(getComputedStyle(screen.getByText('SM').element()).fontSize).toBe('12px');
    });

    it('takes the text size of its caller over the one of its avatar', async () => {
      const screen = await render(
        <Avatar size='sm'>
          <AvatarFallback className='text-base'>AL</AvatarFallback>
        </Avatar>,
      );
      expect(getComputedStyle(screen.getByText('AL').element()).fontSize).toBe('16px');
    });
  });

  describe('AvatarBadge()', () => {
    it('sits at the bottom end of the avatar', async () => {
      const screen = await render(
        <Avatar data-testid='avatar'>
          <AvatarFallback>AL</AvatarFallback>
          <AvatarBadge data-testid='badge' />
        </Avatar>,
      );
      const avatar = screen.getByTestId('avatar').element().getBoundingClientRect();
      const badge = screen.getByTestId('badge').element().getBoundingClientRect();
      expect(badge.right).toBe(avatar.right);
      expect(badge.bottom).toBe(avatar.bottom);
    });

    describe('sizes', () => {
      interface Example {
        readonly description: string;
        readonly size: AvatarSize;
        readonly expected: number;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'is 10 px wide in an avatar of the default size',
          size: 'default',
          expected: 10,
        },
        { description: 'is 8 px wide in an avatar of the sm size', size: 'sm', expected: 8 },
        { description: 'is 12 px wide in an avatar of the lg size', size: 'lg', expected: 12 },
      ];
      for (const { description, size, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Avatar size={size}>
              <AvatarFallback>AL</AvatarFallback>
              <AvatarBadge data-testid='badge' />
            </Avatar>,
          );
          expect(screen.getByTestId('badge').element().getBoundingClientRect().width).toBe(
            expected,
          );
        });
      }
    });

    it('takes the size of its caller over the one of its avatar', async () => {
      const screen = await render(
        <Avatar size='sm'>
          <AvatarFallback>AL</AvatarFallback>
          <AvatarBadge data-testid='badge' className='size-4' />
        </Avatar>,
      );
      expect(screen.getByTestId('badge').element().getBoundingClientRect().width).toBe(16);
    });
  });

  describe('AvatarGroup()', () => {
    it('overlaps its avatars', async () => {
      const screen = await render(
        <AvatarGroup>
          <Avatar data-testid='first'>
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar data-testid='second'>
            <AvatarFallback>GH</AvatarFallback>
          </Avatar>
        </AvatarGroup>,
      );
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(second.left).toBeLessThan(first.right);
    });

    it('gives its avatars a ring in the page color', async () => {
      const screen = await render(
        <AvatarGroup>
          <Avatar data-testid='avatar'>
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
        </AvatarGroup>,
      );
      expect(getComputedStyle(screen.getByTestId('avatar').element()).boxShadow).not.toBe('none');
    });
  });

  describe('AvatarGroupCount()', () => {
    describe('sizes', () => {
      interface Example {
        readonly description: string;
        readonly size: AvatarSize;
        readonly expected: { readonly count: number; readonly icon: number };
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'is 32 px wide, with an icon of 16 px, beside avatars of the default size',
          size: 'default',
          expected: { count: 32, icon: 16 },
        },
        {
          description: 'is 24 px wide, with an icon of 12 px, beside avatars of the sm size',
          size: 'sm',
          expected: { count: 24, icon: 12 },
        },
        {
          description: 'is 40 px wide, with an icon of 20 px, beside avatars of the lg size',
          size: 'lg',
          expected: { count: 40, icon: 20 },
        },
      ];
      for (const { description, size, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <AvatarGroup>
              <Avatar size={size}>
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <AvatarGroupCount data-testid='count'>
                <Plus data-testid='icon' />
              </AvatarGroupCount>
            </AvatarGroup>,
          );
          const count = screen.getByTestId('count').element().getBoundingClientRect();
          const icon = screen.getByTestId('icon').element().getBoundingClientRect();
          expect(count.width).toBe(expected.count);
          expect(count.height).toBe(expected.count);
          expect(icon.width).toBe(expected.icon);
        });
      }
    });

    it('takes the size of its caller over the one of the avatars beside it', async () => {
      const screen = await render(
        <AvatarGroup>
          <Avatar size='lg'>
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <AvatarGroupCount data-testid='count' className='size-12'>
            +3
          </AvatarGroupCount>
        </AvatarGroup>,
      );
      expect(screen.getByTestId('count').element().getBoundingClientRect().width).toBe(48);
    });

    it('is 32 px wide outside a group', async () => {
      const screen = await render(<AvatarGroupCount data-testid='count'>+3</AvatarGroupCount>);
      expect(screen.getByTestId('count').element().getBoundingClientRect().width).toBe(32);
    });
  });
});
