import { Inbox } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../../../src/ui/empty';
import { themeColor } from '../theme-color';

describe('empty', () => {
  describe('Empty()', () => {
    it('centers its parts in a column', async () => {
      const screen = await render(
        <div className='w-96'>
          <Empty data-testid='empty'>
            <EmptyHeader data-testid='header'>
              <EmptyTitle>No messages</EmptyTitle>
            </EmptyHeader>
            <EmptyContent data-testid='content'>
              <button type='button'>Refresh</button>
            </EmptyContent>
          </Empty>
        </div>,
      );
      const empty = screen.getByTestId('empty').element().getBoundingClientRect();
      const header = screen.getByTestId('header').element().getBoundingClientRect();
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      expect(content.top).toBeGreaterThanOrEqual(header.bottom);
      expect(
        Math.abs(header.left + header.width / 2 - (empty.left + empty.width / 2)),
      ).toBeLessThan(1);
      expect(empty.width).toBe(384);
    });

    it('shows a dashed border in the theme border color once a class gives it a width', async () => {
      const screen = await render(
        <Empty data-testid='empty' className='border'>
          Nothing
        </Empty>,
      );
      const style = getComputedStyle(screen.getByTestId('empty').element());
      expect(style.borderTopStyle).toBe('dashed');
      expect(style.borderTopWidth).toBe('1px');
      expect(style.borderTopColor).toBe(themeColor('--border'));
    });

    it('has a padding of 12 px and a gap of 12 px between its header and its content', async () => {
      const screen = await render(
        <Empty data-testid='empty'>
          <EmptyHeader>
            <EmptyTitle>No messages</EmptyTitle>
          </EmptyHeader>
          <EmptyContent>Refresh</EmptyContent>
        </Empty>,
      );
      const style = getComputedStyle(screen.getByTestId('empty').element());
      expect(style.paddingTop).toBe('12px');
      expect(style.paddingLeft).toBe('12px');
      expect(style.rowGap).toBe('12px');
    });

    it('takes the classes of its caller over its own', async () => {
      const screen = await render(
        <Empty data-testid='empty' className='p-2'>
          Nothing
        </Empty>,
      );
      expect(getComputedStyle(screen.getByTestId('empty').element()).paddingTop).toBe('8px');
    });
  });

  describe('EmptyMedia()', () => {
    it('is an icon of 16 px in a muted square of 32 px with the icon look', async () => {
      const screen = await render(
        <EmptyMedia variant='icon' data-testid='media'>
          <Inbox data-testid='icon' />
        </EmptyMedia>,
      );
      const media = screen.getByTestId('media').element();
      expect(media.dataset['variant']).toBe('icon');
      expect(media.getBoundingClientRect().width).toBe(32);
      expect(getComputedStyle(media).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(screen.getByTestId('icon').element().getBoundingClientRect().width).toBe(16);
    });

    it('has no background by default', async () => {
      const screen = await render(
        <EmptyMedia data-testid='media'>
          <Inbox />
        </EmptyMedia>,
      );
      expect(getComputedStyle(screen.getByTestId('media').element()).backgroundColor).toBe(
        'rgba(0, 0, 0, 0)',
      );
    });
  });

  describe('EmptyDescription()', () => {
    it('is a paragraph in a muted color', async () => {
      const screen = await render(
        <div>
          <EmptyTitle>No messages</EmptyTitle>
          <EmptyDescription>New messages show up here.</EmptyDescription>
        </div>,
      );
      const description = screen.getByText('New messages show up here.').element();
      expect(description.tagName).toBe('P');
      expect(getComputedStyle(description).color).not.toBe(
        getComputedStyle(screen.getByText('No messages').element()).color,
      );
    });
  });
});
