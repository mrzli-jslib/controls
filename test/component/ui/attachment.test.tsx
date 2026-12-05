import { FileText } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '../../../src/ui/attachment';
import type { AttachmentSize, AttachmentState } from '../../../src/ui/attachment-variants';
import { Spinner } from '../../../src/ui/spinner';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

// A 1 px image that loads at once.
const IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';

describe('attachment', () => {
  describe('Attachment()', () => {
    it('sets its state, size and orientation as data attributes, which default to done, default and horizontal', async () => {
      const screen = await render(
        <>
          <Attachment data-testid='plain' />
          <Attachment data-testid='set' state='error' size='xs' orientation='vertical' />
        </>,
      );
      const plain = screen.getByTestId('plain').element().dataset;
      const set = screen.getByTestId('set').element().dataset;
      expect([plain['state'], plain['size'], plain['orientation']]).toEqual([
        'done',
        'default',
        'horizontal',
      ]);
      expect([set['state'], set['size'], set['orientation']]).toEqual(['error', 'xs', 'vertical']);
    });

    describe('border', () => {
      interface Example {
        readonly description: string;
        readonly state: AttachmentState;
        readonly style: string;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'is dashed while idle', state: 'idle', style: 'dashed' },
        { description: 'is solid while uploading', state: 'uploading', style: 'solid' },
        { description: 'is solid while processing', state: 'processing', style: 'solid' },
        { description: 'is solid when it has failed', state: 'error', style: 'solid' },
        { description: 'is solid when it is done', state: 'done', style: 'solid' },
      ];
      for (const { description, state, style } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(<Attachment state={state} data-testid='attachment' />);
          expect(getComputedStyle(screen.getByTestId('attachment').element()).borderTopStyle).toBe(
            style,
          );
        });
      }
    });

    it('has a border in another color when it has failed', async () => {
      const screen = await render(
        <>
          <Attachment data-testid='done' />
          <Attachment state='error' data-testid='error' />
        </>,
      );
      expect(getComputedStyle(screen.getByTestId('error').element()).borderTopColor).not.toBe(
        getComputedStyle(screen.getByTestId('done').element()).borderTopColor,
      );
    });

    describe('sizes', () => {
      interface Example {
        readonly description: string;
        readonly size: AttachmentSize | undefined;
        readonly expected: number;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'has a media of 32 px with the size left out',
          size: undefined,
          expected: 32,
        },
        { description: 'has a media of 32 px in the default size', size: 'default', expected: 32 },
        { description: 'has a media of 28 px in the sm size', size: 'sm', expected: 28 },
        { description: 'has a media of 24 px in the xs size', size: 'xs', expected: 24 },
      ];
      for (const { description, size, expected } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Attachment size={size}>
              <AttachmentMedia data-testid='media' />
            </Attachment>,
          );
          const rect = screen.getByTestId('media').element().getBoundingClientRect();
          expect(rect.width).toBe(expected);
          expect(rect.height).toBe(expected);
        });
      }
    });

    describe('paddings', () => {
      interface Example {
        readonly size: AttachmentSize;
        readonly parts: 'media' | 'content' | 'both' | 'none';
        readonly expected: readonly [string, string];
      }
      const EXAMPLES: readonly Example[] = [
        { size: 'default', parts: 'media', expected: ['4px', '4px'] },
        { size: 'default', parts: 'content', expected: ['8px', '4px'] },
        { size: 'default', parts: 'both', expected: ['4px', '4px'] },
        { size: 'default', parts: 'none', expected: ['0px', '0px'] },
        { size: 'sm', parts: 'media', expected: ['2px', '2px'] },
        { size: 'sm', parts: 'content', expected: ['6px', '2px'] },
        { size: 'sm', parts: 'both', expected: ['2px', '2px'] },
        { size: 'xs', parts: 'media', expected: ['2px', '2px'] },
        { size: 'xs', parts: 'content', expected: ['6px', '2px'] },
        { size: 'xs', parts: 'both', expected: ['2px', '2px'] },
      ];
      for (const { size, parts, expected } of EXAMPLES) {
        const [sides, above] = expected;
        it(`has a padding of ${sides} at its sides and ${above} above in the ${size} size with ${parts}`, async () => {
          const screen = await render(
            <Attachment size={size} data-testid='attachment'>
              {(parts === 'media' || parts === 'both') && <AttachmentMedia />}
              {(parts === 'content' || parts === 'both') && (
                <AttachmentContent>Name</AttachmentContent>
              )}
            </Attachment>,
          );
          const style = getComputedStyle(screen.getByTestId('attachment').element());
          expect([style.paddingLeft, style.paddingTop]).toEqual(expected);
        });
      }
    });

    it('puts the media of a horizontal attachment beside its content, and above it in a vertical one', async () => {
      const screen = await render(
        <>
          <Attachment data-testid='horizontal'>
            <AttachmentMedia data-testid='horizontal-media' />
            <AttachmentContent data-testid='horizontal-content'>Name</AttachmentContent>
          </Attachment>
          <Attachment orientation='vertical'>
            <AttachmentMedia data-testid='vertical-media' />
            <AttachmentContent data-testid='vertical-content'>Name</AttachmentContent>
          </Attachment>
        </>,
      );
      const horizontalMedia = screen
        .getByTestId('horizontal-media')
        .element()
        .getBoundingClientRect();
      const horizontalContent = screen
        .getByTestId('horizontal-content')
        .element()
        .getBoundingClientRect();
      const verticalMedia = screen.getByTestId('vertical-media').element().getBoundingClientRect();
      const verticalContent = screen
        .getByTestId('vertical-content')
        .element()
        .getBoundingClientRect();
      expect(horizontalMedia.right).toBeLessThanOrEqual(horizontalContent.left);
      expect(verticalMedia.bottom).toBeLessThanOrEqual(verticalContent.top);
    });

    it('is 96 px wide with text, and 80 px wide without, in the vertical orientation', async () => {
      const screen = await render(
        <>
          <Attachment orientation='vertical' data-testid='with-text'>
            <AttachmentMedia />
            <AttachmentContent>Name</AttachmentContent>
          </Attachment>
          <Attachment orientation='vertical' data-testid='without-text'>
            <AttachmentMedia />
          </Attachment>
        </>,
      );
      expect(screen.getByTestId('with-text').element().getBoundingClientRect().width).toBe(96);
      expect(screen.getByTestId('without-text').element().getBoundingClientRect().width).toBe(80);
    });

    it('takes a width of its caller over the one of its orientation', async () => {
      const screen = await render(
        <Attachment orientation='vertical' className='w-40' data-testid='attachment'>
          <AttachmentMedia />
        </Attachment>,
      );
      expect(screen.getByTestId('attachment').element().getBoundingClientRect().width).toBe(160);
    });

    it('takes a width of its caller over the one of a vertical attachment with text', async () => {
      const screen = await render(
        <Attachment orientation='vertical' className='w-40' data-testid='attachment'>
          <AttachmentMedia />
          <AttachmentContent>Name</AttachmentContent>
        </Attachment>,
      );
      expect(screen.getByTestId('attachment').element().getBoundingClientRect().width).toBe(160);
    });

    it('takes a padding of its caller over the one of its parts', async () => {
      const screen = await render(
        <>
          <Attachment className='p-3' data-testid='with-content'>
            <AttachmentMedia />
            <AttachmentContent>Name</AttachmentContent>
          </Attachment>
          <Attachment className='p-3' data-testid='with-media'>
            <AttachmentMedia />
          </Attachment>
        </>,
      );
      for (const testId of ['with-content', 'with-media']) {
        const style = getComputedStyle(screen.getByTestId(testId).element());
        expect([style.paddingLeft, style.paddingTop]).toEqual(['12px', '12px']);
      }
    });

    it('takes a hover background of its caller over its own while it has a trigger', async () => {
      const screen = await render(
        <Attachment className='hover:bg-transparent' data-testid='attachment'>
          <AttachmentContent>Name</AttachmentContent>
          <AttachmentTrigger aria-label='Open' />
        </Attachment>,
      );
      await screen.getByRole('button', { name: 'Open' }).hover();
      await expect
        .poll(() => getComputedStyle(screen.getByTestId('attachment').element()).backgroundColor)
        .toBe(TRANSPARENT);
    });

    it('has a background while a button inside it is hovered', async () => {
      const screen = await render(
        <Attachment data-testid='attachment'>
          <AttachmentContent>Name</AttachmentContent>
          <AttachmentTrigger aria-label='Open' />
        </Attachment>,
      );
      const attachment = screen.getByTestId('attachment');
      const before = getComputedStyle(attachment.element()).backgroundColor;
      await screen.getByRole('button', { name: 'Open' }).hover();
      await expect
        .poll(() => getComputedStyle(attachment.element()).backgroundColor)
        .not.toBe(before);
    });
  });

  describe('AttachmentMedia()', () => {
    it('makes a spinner in it 24 px in a vertical attachment, unless a caller gives its size', async () => {
      const screen = await render(
        <>
          <Attachment orientation='vertical'>
            <AttachmentMedia>
              <Spinner aria-label='Default' />
            </AttachmentMedia>
          </Attachment>
          <Attachment orientation='vertical'>
            <AttachmentMedia>
              <Spinner aria-label='Sized' className='size-3' />
            </AttachmentMedia>
          </Attachment>
        </>,
      );
      const sized = screen.getByRole('status', { name: 'Sized' }).element();
      const unsized = screen.getByRole('status', { name: 'Default' }).element();
      expect(unsized.getBoundingClientRect().width).toBe(24);
      expect(sized.getBoundingClientRect().width).toBe(12);
    });

    it('leaves a spinner nested deeper in it at its own size', async () => {
      const screen = await render(
        <Attachment orientation='vertical'>
          <AttachmentMedia>
            <span>
              <Spinner />
            </span>
          </AttachmentMedia>
        </Attachment>,
      );
      expect(screen.getByRole('status').element().getBoundingClientRect().width).toBe(16);
    });

    it('is a muted square, and in the destructive colors when the attachment has failed', async () => {
      const screen = await render(
        <>
          <Attachment>
            <AttachmentMedia data-testid='done' />
          </Attachment>
          <Attachment state='error'>
            <AttachmentMedia data-testid='error' />
          </Attachment>
        </>,
      );
      const done = getComputedStyle(screen.getByTestId('done').element());
      const error = getComputedStyle(screen.getByTestId('error').element());
      expect(done.backgroundColor).not.toBe(TRANSPARENT);
      expect(error.backgroundColor).not.toBe(done.backgroundColor);
      expect(error.color).not.toBe(done.color);
    });

    it('fills the width of a vertical attachment', async () => {
      const screen = await render(
        <Attachment orientation='vertical' data-testid='attachment'>
          <AttachmentMedia data-testid='media' />
        </Attachment>,
      );
      const attachment = screen.getByTestId('attachment').element().getBoundingClientRect();
      const media = screen.getByTestId('media').element().getBoundingClientRect();
      // The attachment's border and padding of 1 px and 4 px at each side.
      expect(media.width).toBe(attachment.width - 10);
    });

    it('has icons of 16 px, 14 px in the xs size and 24 px in a vertical attachment', async () => {
      const screen = await render(
        <>
          <Attachment>
            <AttachmentMedia>
              <FileText data-testid='default' />
            </AttachmentMedia>
          </Attachment>
          <Attachment size='xs'>
            <AttachmentMedia>
              <FileText data-testid='xs' />
            </AttachmentMedia>
          </Attachment>
          <Attachment orientation='vertical'>
            <AttachmentMedia>
              <FileText data-testid='vertical' />
            </AttachmentMedia>
          </Attachment>
        </>,
      );
      const width = (testId: string): number =>
        screen.getByTestId(testId).element().getBoundingClientRect().width;
      expect([width('default'), width('xs'), width('vertical')]).toEqual([16, 14, 24]);
    });

    describe('an image', () => {
      interface Example {
        readonly description: string;
        readonly state: AttachmentState;
        readonly opacity: string;
      }
      const EXAMPLES: readonly Example[] = [
        { description: 'is dimmed while uploading', state: 'uploading', opacity: '0.6' },
        { description: 'is dimmed while processing', state: 'processing', opacity: '0.6' },
        { description: 'is dimmed when the attachment has failed', state: 'error', opacity: '0.6' },
        { description: 'is not dimmed while idle', state: 'idle', opacity: '1' },
        { description: 'is not dimmed when done', state: 'done', opacity: '1' },
      ];
      for (const { description, state, opacity } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <Attachment state={state}>
              <AttachmentMedia variant='image' data-testid='media'>
                <img src={IMAGE} alt='' />
              </AttachmentMedia>
            </Attachment>,
          );
          expect(getComputedStyle(screen.getByTestId('media').element()).opacity).toBe(opacity);
        });
      }

      it('fills the media', async () => {
        const screen = await render(
          <Attachment>
            <AttachmentMedia variant='image' data-testid='media'>
              <img src={IMAGE} alt='' data-testid='image' />
            </AttachmentMedia>
          </Attachment>,
        );
        expect(screen.getByTestId('image').element().getBoundingClientRect().width).toBe(32);
      });

      it('takes a fit of the image from its class over its own', async () => {
        const screen = await render(
          <Attachment>
            <AttachmentMedia variant='image'>
              <img src={IMAGE} alt='' className='object-contain' data-testid='image' />
            </AttachmentMedia>
          </Attachment>,
        );
        expect(getComputedStyle(screen.getByTestId('image').element()).objectFit).toBe('contain');
      });
    });

    it('is not dimmed with the icon look, in any state', async () => {
      const screen = await render(
        <Attachment state='uploading'>
          <AttachmentMedia data-testid='media' />
        </Attachment>,
      );
      expect(getComputedStyle(screen.getByTestId('media').element()).opacity).toBe('1');
    });
  });

  describe('AttachmentTitle()', () => {
    interface Example {
      readonly description: string;
      readonly state: AttachmentState;
      readonly pulses: boolean;
    }
    const EXAMPLES: readonly Example[] = [
      { description: 'pulses while uploading', state: 'uploading', pulses: true },
      { description: 'pulses while processing', state: 'processing', pulses: true },
      { description: 'does not pulse while idle', state: 'idle', pulses: false },
      { description: 'does not pulse when it has failed', state: 'error', pulses: false },
      { description: 'does not pulse when done', state: 'done', pulses: false },
    ];
    for (const { description, state, pulses } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <Attachment state={state}>
            <AttachmentContent>
              <AttachmentTitle>Name</AttachmentTitle>
            </AttachmentContent>
          </Attachment>,
        );
        expect(getComputedStyle(screen.getByText('Name').element()).animationName !== 'none').toBe(
          pulses,
        );
      });
    }

    it('ends with an ellipsis when it does not fit', async () => {
      const screen = await render(
        <Attachment className='w-32'>
          <AttachmentContent>
            <AttachmentTitle>{'a-very-long-name '.repeat(5)}</AttachmentTitle>
          </AttachmentContent>
        </Attachment>,
      );
      const style = getComputedStyle(screen.getByText(/a-very-long-name/).element());
      expect([style.textOverflow, style.whiteSpace]).toEqual(['ellipsis', 'nowrap']);
    });
  });

  describe('AttachmentDescription()', () => {
    it('is muted, and in the destructive color when the attachment has failed', async () => {
      const screen = await render(
        <>
          <Attachment>
            <AttachmentContent>
              <AttachmentDescription>Fine</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
          <Attachment state='error'>
            <AttachmentContent>
              <AttachmentDescription>Broken</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        </>,
      );
      expect(getComputedStyle(screen.getByText('Broken').element()).color).not.toBe(
        getComputedStyle(screen.getByText('Fine').element()).color,
      );
    });

    it('takes a color of its caller over the one of the state', async () => {
      const screen = await render(
        <Attachment state='error'>
          <AttachmentContent>
            <AttachmentDescription className='text-black'>Broken</AttachmentDescription>
          </AttachmentContent>
        </Attachment>,
      );
      expect(getComputedStyle(screen.getByText('Broken').element()).color).toBe('rgb(0, 0, 0)');
    });
  });

  describe('AttachmentActions()', () => {
    it('stand at the end of a horizontal attachment, and over the top corner of a vertical one', async () => {
      const screen = await render(
        <>
          <Attachment data-testid='horizontal'>
            <AttachmentContent>Name</AttachmentContent>
            <AttachmentActions data-testid='horizontal-actions' />
          </Attachment>
          <Attachment orientation='vertical' data-testid='vertical'>
            <AttachmentMedia />
            <AttachmentActions data-testid='vertical-actions'>
              <AttachmentAction aria-label='Remove' />
            </AttachmentActions>
          </Attachment>
        </>,
      );
      const horizontalContent = screen
        .getByTestId('horizontal-actions')
        .element()
        .getBoundingClientRect();
      const horizontal = screen.getByTestId('horizontal').element().getBoundingClientRect();
      const verticalActions = screen
        .getByTestId('vertical-actions')
        .element()
        .getBoundingClientRect();
      const vertical = screen.getByTestId('vertical').element().getBoundingClientRect();
      expect(horizontalContent.right).toBeLessThanOrEqual(horizontal.right);
      expect(horizontalContent.left).toBeGreaterThan(horizontal.left);
      // 1 px of border, and 8 px from the corner of the box.
      expect(vertical.right - verticalActions.right).toBe(9);
      expect(verticalActions.top - vertical.top).toBe(9);
    });
  });

  describe('AttachmentAction()', () => {
    it('is a ghost button of 20 px, and runs its onClick', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(<AttachmentAction aria-label='Remove' onClick={onClick} />);
      const button = screen.getByRole('button', { name: 'Remove' });
      expect(button.element().getBoundingClientRect().width).toBe(20);
      expect(getComputedStyle(button.element()).backgroundColor).toBe(TRANSPARENT);
      await button.click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('takes the look and the size of its caller', async () => {
      const screen = await render(
        <AttachmentAction aria-label='Remove' variant='default' size='icon' />,
      );
      const button = screen.getByRole('button', { name: 'Remove' }).element();
      expect(button.getBoundingClientRect().width).toBe(28);
      expect(getComputedStyle(button).backgroundColor).not.toBe(TRANSPARENT);
    });
  });

  describe('AttachmentTrigger()', () => {
    it('is a button that covers its attachment, and runs its onClick', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <Attachment data-testid='attachment'>
          <AttachmentContent>Name</AttachmentContent>
          <AttachmentTrigger aria-label='Open' onClick={onClick} />
        </Attachment>,
      );
      const trigger = screen.getByRole('button', { name: 'Open' });
      expect(trigger.element().getAttribute('type')).toBe('button');
      expect(trigger.element().getBoundingClientRect()).toEqual(
        screen.getByTestId('attachment').element().getBoundingClientRect(),
      );
      await trigger.click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('is a link that its render prop makes, with no type', async () => {
      const screen = await render(
        <Attachment>
          <AttachmentContent>Name</AttachmentContent>
          {/* The link's name is its aria-label, which the rule cannot see. */}
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
          <AttachmentTrigger render={<a href='/fruit-list' />} aria-label='Open' />
        </Attachment>,
      );
      const link = screen.getByRole('link', { name: 'Open' }).element();
      expect(link.getAttribute('href')).toBe('/fruit-list');
      expect(link.hasAttribute('type')).toBe(false);
      expect(link.dataset['slot']).toBe('attachment-trigger');
    });
  });

  describe('AttachmentGroup()', () => {
    it('scrolls sideways without a scrollbar, and keeps its attachments at their width', async () => {
      const screen = await render(
        <div style={{ width: 200 }}>
          <AttachmentGroup data-testid='group'>
            {['apples', 'pears', 'plums', 'cherries'].map((name) => (
              <Attachment key={name} data-testid={name}>
                <AttachmentContent>{name}.txt</AttachmentContent>
              </Attachment>
            ))}
          </AttachmentGroup>
        </div>,
      );
      const group = screen.getByTestId('group').element();
      expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
      expect(getComputedStyle(group).overflowX).toBe('auto');
      // The group's height has no scrollbar in it: the padding of 4 px and the
      // card's own height.
      expect(group.getBoundingClientRect().height).toBe(group.clientHeight);
      expect(screen.getByTestId('apples').element().getBoundingClientRect().width).toBeLessThan(
        group.clientWidth,
      );
    });

    it('has a gap of 8 px between its attachments', async () => {
      const screen = await render(
        <AttachmentGroup>
          <Attachment data-testid='first'>
            <AttachmentContent>One</AttachmentContent>
          </Attachment>
          <Attachment data-testid='second'>
            <AttachmentContent>Two</AttachmentContent>
          </Attachment>
        </AttachmentGroup>,
      );
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(second.left - first.right).toBe(8);
    });

    it('snaps each attachment to its start, unless the attachment says otherwise', async () => {
      const screen = await render(
        <AttachmentGroup>
          <Attachment data-testid='plain'>
            <AttachmentContent>One</AttachmentContent>
          </Attachment>
          <Attachment className='snap-center' data-testid='centered'>
            <AttachmentContent>Two</AttachmentContent>
          </Attachment>
        </AttachmentGroup>,
      );
      expect(getComputedStyle(screen.getByTestId('plain').element()).scrollSnapAlign).toBe('start');
      expect(getComputedStyle(screen.getByTestId('centered').element()).scrollSnapAlign).toBe(
        'center',
      );
    });

    it('does not snap an attachment outside a group', async () => {
      const screen = await render(
        <Attachment data-testid='attachment'>
          <AttachmentContent>One</AttachmentContent>
        </Attachment>,
      );
      expect(getComputedStyle(screen.getByTestId('attachment').element()).scrollSnapAlign).toBe(
        'none',
      );
    });
  });
});
