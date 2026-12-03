import { File } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '../../../src/ui/item';
import type { ItemSize, ItemVariant } from '../../../src/ui/item-variants';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

// A 1 px image that loads at once.
const IMAGE = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

describe('item', () => {
  describe('Item()', () => {
    it('is a <div> that carries its look and size as data attributes', async () => {
      const screen = await render(
        <Item variant='outline' size='xs' data-testid='item'>
          Report
        </Item>,
      );
      const item = screen.getByTestId('item').element();
      expect(item.tagName).toBe('DIV');
      expect(item.dataset['slot']).toBe('item');
      expect(item.dataset['variant']).toBe('outline');
      expect(item.dataset['size']).toBe('xs');
    });

    it('is as wide as its box', async () => {
      const screen = await render(
        <div className='w-72'>
          <Item data-testid='item'>Report</Item>
        </div>,
      );
      expect(screen.getByTestId('item').element().getBoundingClientRect().width).toBe(288);
    });

    describe('looks', () => {
      interface Example {
        readonly description: string;
        readonly variant: ItemVariant;
        readonly bordered: boolean;
        readonly filled: boolean;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'has no visible border and no background with the default look',
          variant: 'default',
          bordered: false,
          filled: false,
        },
        {
          description: 'has a visible border and no background with the outline look',
          variant: 'outline',
          bordered: true,
          filled: false,
        },
        {
          description: 'has no visible border and a background with the muted look',
          variant: 'muted',
          bordered: false,
          filled: true,
        },
      ];
      for (const { description, variant, bordered, filled } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Item variant={variant} data-testid='item'>
              Report
            </Item>,
          );
          const style = getComputedStyle(screen.getByTestId('item').element());
          expect(style.borderTopWidth).toBe('1px');
          expect(style.borderTopColor === TRANSPARENT).toBe(!bordered);
          expect(style.backgroundColor === TRANSPARENT).toBe(!filled);
        });
      }
    });

    describe('sizes', () => {
      interface Example {
        readonly description: string;
        readonly size: ItemSize;
        readonly padding: { readonly top: string; readonly left: string };
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'has a padding of 6 px above and 8 px at its sides with the default size',
          size: 'default',
          padding: { top: '6px', left: '8px' },
        },
        {
          description: 'has a padding of 6 px above and 8 px at its sides with the sm size',
          size: 'sm',
          padding: { top: '6px', left: '8px' },
        },
        {
          description: 'has a padding of 4 px above and 6 px at its sides with the xs size',
          size: 'xs',
          padding: { top: '4px', left: '6px' },
        },
      ];
      for (const { description, size, padding } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Item size={size} data-testid='item'>
              Report
            </Item>,
          );
          const style = getComputedStyle(screen.getByTestId('item').element());
          expect(style.paddingTop).toBe(padding.top);
          expect(style.paddingLeft).toBe(padding.left);
        });
      }
    });

    it('has a gap of 8 px between its parts in each size', async () => {
      const screen = await render(
        <div>
          <Item data-testid='default'>A</Item>
          <Item size='sm' data-testid='sm'>
            B
          </Item>
          <Item size='xs' data-testid='xs'>
            C
          </Item>
        </div>,
      );
      for (const id of ['default', 'sm', 'xs']) {
        const style = getComputedStyle(screen.getByTestId(id).element());
        expect(style.columnGap).toBe('8px');
        expect(style.rowGap).toBe('8px');
      }
    });

    it('lays out its media, its content and its actions in a row', async () => {
      const screen = await render(
        <Item className='w-80'>
          <ItemMedia variant='icon' data-testid='media'>
            <File />
          </ItemMedia>
          <ItemContent data-testid='content'>
            <ItemTitle>report.pdf</ItemTitle>
            <ItemDescription>Uploaded today.</ItemDescription>
          </ItemContent>
          <ItemActions data-testid='actions'>
            <button type='button'>Open</button>
          </ItemActions>
        </Item>,
      );
      const media = screen.getByTestId('media').element().getBoundingClientRect();
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      const actions = screen.getByTestId('actions').element().getBoundingClientRect();
      expect(content.left).toBeGreaterThanOrEqual(media.right);
      expect(actions.left).toBeGreaterThanOrEqual(content.right);
      expect(Math.abs(media.top - content.top)).toBeLessThan(6);
      expect(content.width).toBeGreaterThan(100);
    });

    it('is rendered as the element of render, keeping its look', async () => {
      const screen = await render(
        // The link's text is the item's children, which the rule cannot see.
        // oxlint-disable-next-line jsx-a11y/control-has-associated-label
        <Item render={<a href='/report' />} variant='outline'>
          Report
        </Item>,
      );
      const link = screen.getByRole('link', { name: 'Report' });
      await expect.element(link).toHaveAttribute('data-slot', 'item');
      expect(getComputedStyle(link.element()).borderTopWidth).toBe('1px');
    });

    it('takes the classes of its caller over its own', async () => {
      const screen = await render(
        <Item className='py-6' data-testid='item'>
          Report
        </Item>,
      );
      expect(getComputedStyle(screen.getByTestId('item').element()).paddingTop).toBe('24px');
    });
  });

  describe('ItemGroup()', () => {
    it('puts its items in a column with a gap of 8 px, which is smaller for small items', async () => {
      const screen = await render(
        <div>
          <ItemGroup data-testid='plain'>
            <Item>A</Item>
          </ItemGroup>
          <ItemGroup data-testid='small'>
            <Item size='sm'>B</Item>
          </ItemGroup>
          <ItemGroup data-testid='extra-small'>
            <Item size='xs'>C</Item>
          </ItemGroup>
        </div>,
      );
      const gap = (id: string) => getComputedStyle(screen.getByTestId(id).element()).rowGap;
      expect(gap('plain')).toBe('8px');
      expect(gap('small')).toBe('6px');
      expect(gap('extra-small')).toBe('4px');
    });

    it('follows the size of its items only, not that of other parts in them', async () => {
      const screen = await render(
        <ItemGroup data-testid='group'>
          <Item>
            <ItemMedia>
              <span data-size='sm'>A</span>
            </ItemMedia>
          </Item>
        </ItemGroup>,
      );
      expect(getComputedStyle(screen.getByTestId('group').element()).rowGap).toBe('8px');
    });

    it('takes the gap of its caller over the one of its items', async () => {
      const screen = await render(
        <ItemGroup data-testid='group' className='gap-5'>
          <Item size='sm'>A</Item>
        </ItemGroup>,
      );
      expect(getComputedStyle(screen.getByTestId('group').element()).rowGap).toBe('20px');
    });
  });

  describe('ItemSeparator()', () => {
    it('is a horizontal line between two items', async () => {
      const screen = await render(
        <ItemGroup className='w-60'>
          <Item data-testid='first'>A</Item>
          <ItemSeparator />
          <Item>B</Item>
        </ItemGroup>,
      );
      const line = screen.getByRole('separator');
      await expect.element(line).toHaveAttribute('data-orientation', 'horizontal');
      const box = line.element().getBoundingClientRect();
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      expect(box.width).toBe(240);
      expect(box.height).toBe(1);
      // The group's gap of 8 px and the line's margin of 4 px.
      expect(box.top).toBeCloseTo(first.bottom + 12);
    });
  });

  describe('ItemMedia()', () => {
    it('is an image of 32 px, and of 24 px in an item of the xs size', async () => {
      const screen = await render(
        <div>
          <Item>
            <ItemMedia variant='image' data-testid='plain'>
              <img alt='plain' src={IMAGE} />
            </ItemMedia>
          </Item>
          <Item size='sm'>
            <ItemMedia variant='image' data-testid='small'>
              <img alt='small' src={IMAGE} />
            </ItemMedia>
          </Item>
          <Item size='xs'>
            <ItemMedia variant='image' data-testid='extra-small'>
              <img alt='extra small' src={IMAGE} />
            </ItemMedia>
          </Item>
        </div>,
      );
      const width = (id: string) => screen.getByTestId(id).element().getBoundingClientRect().width;
      expect(width('plain')).toBe(32);
      expect(width('small')).toBe(32);
      expect(width('extra-small')).toBe(24);
    });

    it('takes the size of its caller over the one of its item', async () => {
      const screen = await render(
        <Item size='xs'>
          <ItemMedia variant='image' className='size-10' data-testid='media'>
            <img alt='large' src={IMAGE} />
          </ItemMedia>
        </Item>,
      );
      expect(screen.getByTestId('media').element().getBoundingClientRect().width).toBe(40);
    });
  });

  describe('ItemContent()', () => {
    it('has a gap of 4 px between its title and description, and of 2 px in an item of the xs size', async () => {
      const screen = await render(
        <div>
          <Item>
            <ItemContent data-testid='plain'>
              <ItemTitle>A</ItemTitle>
            </ItemContent>
          </Item>
          <Item size='xs'>
            <ItemContent data-testid='extra-small'>
              <ItemTitle>B</ItemTitle>
            </ItemContent>
          </Item>
        </div>,
      );
      const gap = (id: string) => getComputedStyle(screen.getByTestId(id).element()).rowGap;
      expect(gap('plain')).toBe('4px');
      expect(gap('extra-small')).toBe('2px');
    });

    it('takes the gap of its caller over the one of its item', async () => {
      const screen = await render(
        <Item size='xs'>
          <ItemContent data-testid='content' className='gap-3'>
            <ItemTitle>A</ItemTitle>
          </ItemContent>
        </Item>,
      );
      expect(getComputedStyle(screen.getByTestId('content').element()).rowGap).toBe('12px');
    });
  });

  describe('ItemTitle()', () => {
    it('is in a heavier weight than a description', async () => {
      const screen = await render(
        <ItemContent>
          <ItemTitle>report.pdf</ItemTitle>
          <ItemDescription>Uploaded today.</ItemDescription>
        </ItemContent>,
      );
      const title = getComputedStyle(screen.getByText('report.pdf').element());
      const description = getComputedStyle(screen.getByText('Uploaded today.').element());
      expect(Number(title.fontWeight)).toBeGreaterThan(Number(description.fontWeight));
    });
  });

  describe('ItemDescription()', () => {
    it('is in a muted color', async () => {
      const screen = await render(
        <ItemContent>
          <ItemTitle>report.pdf</ItemTitle>
          <ItemDescription>Uploaded today.</ItemDescription>
        </ItemContent>,
      );
      const title = getComputedStyle(screen.getByText('report.pdf').element());
      const description = getComputedStyle(screen.getByText('Uploaded today.').element());
      expect(description.color).not.toBe(title.color);
    });
  });

  describe('ItemHeader()', () => {
    it('takes a row of its own above the rest of the item', async () => {
      const screen = await render(
        <Item className='w-60'>
          <ItemHeader data-testid='header'>Head</ItemHeader>
          <ItemContent data-testid='content'>Body</ItemContent>
        </Item>,
      );
      const header = screen.getByTestId('header').element().getBoundingClientRect();
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      expect(content.top).toBeGreaterThanOrEqual(header.bottom);
      expect(header.width).toBeGreaterThanOrEqual(content.width);
    });
  });

  describe('ItemFooter()', () => {
    it('takes a row of its own below the rest of the item', async () => {
      const screen = await render(
        <Item className='w-60'>
          <ItemContent data-testid='content'>Body</ItemContent>
          <ItemFooter data-testid='footer'>Foot</ItemFooter>
        </Item>,
      );
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      const footer = screen.getByTestId('footer').element().getBoundingClientRect();
      expect(footer.top).toBeGreaterThanOrEqual(content.bottom);
      expect(footer.width).toBeGreaterThanOrEqual(content.width);
    });
  });
});
