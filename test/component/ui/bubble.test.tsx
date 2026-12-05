import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '../../../src/ui/bubble';
import { BUBBLE_VARIANTS, type BubbleVariant } from '../../../src/ui/bubble-variants';
import { Message, MessageContent } from '../../../src/ui/message';

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

describe('bubble', () => {
  describe('BubbleGroup()', () => {
    it('stacks its bubbles with a gap of 8 px', async () => {
      const screen = await render(
        <BubbleGroup>
          <Bubble data-testid='first'>
            <BubbleContent>One</BubbleContent>
          </Bubble>
          <Bubble data-testid='second'>
            <BubbleContent>Two</BubbleContent>
          </Bubble>
        </BubbleGroup>,
      );
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(second.top - first.bottom).toBe(8);
    });
  });

  describe('Bubble()', () => {
    it('is as wide as its content, and at most 80% of the width it has', async () => {
      const screen = await render(
        <div style={{ width: 400 }}>
          <Bubble data-testid='short'>
            <BubbleContent>Hi</BubbleContent>
          </Bubble>
          <Bubble data-testid='long'>
            <BubbleContent>{'word '.repeat(100)}</BubbleContent>
          </Bubble>
        </div>,
      );
      expect(screen.getByTestId('short').element().getBoundingClientRect().width).toBeLessThan(100);
      expect(screen.getByTestId('long').element().getBoundingClientRect().width).toBe(320);
    });

    it('is as wide as the width it has in the ghost look', async () => {
      const screen = await render(
        <div style={{ width: 400 }}>
          <Bubble variant='ghost' data-testid='bubble'>
            <BubbleContent>{'word '.repeat(100)}</BubbleContent>
          </Bubble>
        </div>,
      );
      expect(screen.getByTestId('bubble').element().getBoundingClientRect().width).toBe(400);
    });

    it('sets its look and side as data attributes, which default to default and start', async () => {
      const screen = await render(
        <>
          <Bubble data-testid='plain' />
          <Bubble data-testid='set' variant='muted' align='end' />
        </>,
      );
      const plain = screen.getByTestId('plain').element().dataset;
      const set = screen.getByTestId('set').element().dataset;
      expect([plain['variant'], plain['align']]).toEqual(['default', 'start']);
      expect([set['variant'], set['align']]).toEqual(['muted', 'end']);
    });

    it('sets the side it stands on as its data attribute in a message at the end side', async () => {
      const screen = await render(
        <Message align='end'>
          <MessageContent>
            <Bubble align='start' data-testid='bubble' />
          </MessageContent>
        </Message>,
      );
      expect(screen.getByTestId('bubble').element().dataset['align']).toBe('end');
    });

    it('stands at the end of its column at the end side, and at the start otherwise', async () => {
      const screen = await render(
        <div style={{ width: 400 }} className='flex flex-col' data-testid='column'>
          <Bubble data-testid='start'>
            <BubbleContent>Hi</BubbleContent>
          </Bubble>
          <Bubble align='end' data-testid='end'>
            <BubbleContent>Hi</BubbleContent>
          </Bubble>
        </div>,
      );
      const column = screen.getByTestId('column').element().getBoundingClientRect();
      expect(screen.getByTestId('start').element().getBoundingClientRect().left).toBe(column.left);
      expect(screen.getByTestId('end').element().getBoundingClientRect().right).toBe(column.right);
    });

    it('stands at the end in a message at the end side, whatever its own side', async () => {
      const screen = await render(
        <div style={{ width: 400 }}>
          <Message align='end' data-testid='message'>
            <MessageContent>
              <Bubble align='start' data-testid='bubble'>
                <BubbleContent>Hi</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        </div>,
      );
      const message = screen.getByTestId('message').element().getBoundingClientRect();
      expect(screen.getByTestId('bubble').element().getBoundingClientRect().right).toBe(
        message.right,
      );
    });

    it('takes a width of its caller over its own', async () => {
      const screen = await render(
        <div style={{ width: 400 }}>
          <Bubble className='max-w-full' data-testid='bubble'>
            <BubbleContent>{'word '.repeat(100)}</BubbleContent>
          </Bubble>
        </div>,
      );
      expect(screen.getByTestId('bubble').element().getBoundingClientRect().width).toBe(400);
    });
  });

  describe('BubbleContent()', () => {
    interface Example {
      readonly variant: BubbleVariant;
      readonly filled: boolean;
    }
    const EXAMPLES: readonly Example[] = [
      { variant: 'default', filled: true },
      { variant: 'secondary', filled: true },
      { variant: 'muted', filled: true },
      { variant: 'tinted', filled: true },
      { variant: 'outline', filled: true },
      { variant: 'ghost', filled: false },
      { variant: 'destructive', filled: true },
    ];
    it('has an example for each look', () => {
      expect(EXAMPLES.map((example) => example.variant)).toEqual([...BUBBLE_VARIANTS]);
    });
    for (const { variant, filled } of EXAMPLES) {
      it(`has ${filled ? 'a background' : 'no background'} in the ${variant} look`, async () => {
        const screen = await render(
          <Bubble variant={variant}>
            <BubbleContent data-testid='content'>Hi</BubbleContent>
          </Bubble>,
        );
        const background = getComputedStyle(
          screen.getByTestId('content').element(),
        ).backgroundColor;
        expect(background === TRANSPARENT).toBe(!filled);
      });
    }

    it('has a padding of 8 px at its sides and 4 px above and below, none in the ghost look', async () => {
      const screen = await render(
        <>
          <Bubble>
            <BubbleContent data-testid='boxed'>Hi</BubbleContent>
          </Bubble>
          <Bubble variant='ghost'>
            <BubbleContent data-testid='ghost'>Hi</BubbleContent>
          </Bubble>
        </>,
      );
      const boxed = getComputedStyle(screen.getByTestId('boxed').element());
      const ghost = getComputedStyle(screen.getByTestId('ghost').element());
      expect([boxed.paddingLeft, boxed.paddingTop]).toEqual(['8px', '4px']);
      expect([ghost.paddingLeft, ghost.paddingTop]).toEqual(['0px', '0px']);
    });

    it('takes a background of its caller over the one of the look', async () => {
      const screen = await render(
        <Bubble variant='muted'>
          <BubbleContent data-testid='content' className='bg-transparent'>
            Hi
          </BubbleContent>
        </Bubble>,
      );
      expect(getComputedStyle(screen.getByTestId('content').element()).backgroundColor).toBe(
        TRANSPARENT,
      );
    });

    it('is a link that its render prop makes, which changes its background on hover', async () => {
      const screen = await render(
        <Bubble variant='muted'>
          {/* The link's text is the content's children, which the rule cannot see. */}
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
          <BubbleContent render={<a href='#plum-cake' />}>Plum cake</BubbleContent>
        </Bubble>,
      );
      const link = screen.getByRole('link', { name: 'Plum cake' });
      expect(link.element().dataset['slot']).toBe('bubble-content');
      const before = getComputedStyle(link.element()).backgroundColor;
      await link.hover();
      await expect.poll(() => getComputedStyle(link.element()).backgroundColor).not.toBe(before);
    });

    it('stays the same on hover while it is not a button or a link', async () => {
      const screen = await render(
        <Bubble variant='muted'>
          <BubbleContent data-testid='content'>Hi</BubbleContent>
        </Bubble>,
      );
      const content = screen.getByTestId('content');
      const before = getComputedStyle(content.element()).backgroundColor;
      await content.hover();
      expect(getComputedStyle(content.element()).backgroundColor).toBe(before);
    });

    it('has the text of a button at the start', async () => {
      const screen = await render(
        <Bubble>
          {/* The button's text is the content's children, which the rule cannot see. */}
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
          <BubbleContent render={<button type='button' />}>Reply</BubbleContent>
        </Bubble>,
      );
      expect(
        getComputedStyle(screen.getByRole('button', { name: 'Reply' }).element()).textAlign,
      ).toBe('left');
    });

    it('takes a text alignment of its caller over the one of a button', async () => {
      const screen = await render(
        <Bubble>
          {/* The button's text is the content's children, which the rule cannot see. */}
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
          <BubbleContent render={<button type='button' />} className='text-center'>
            Reply
          </BubbleContent>
        </Bubble>,
      );
      expect(
        getComputedStyle(screen.getByRole('button', { name: 'Reply' }).element()).textAlign,
      ).toBe('center');
    });
  });

  describe('BubbleReactions()', () => {
    interface Example {
      readonly description: string;
      readonly side: 'top' | 'bottom' | undefined;
      readonly align: 'start' | 'end' | undefined;
    }
    const EXAMPLES: readonly Example[] = [
      { description: 'stands at the bottom end by default', side: undefined, align: undefined },
      { description: 'stands at the top start', side: 'top', align: 'start' },
    ];
    for (const { description, side, align } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <Bubble data-testid='bubble'>
            <BubbleContent>Hello there, friend</BubbleContent>
            <BubbleReactions side={side} align={align} data-testid='reactions'>
              <span>+1</span>
            </BubbleReactions>
          </Bubble>,
        );
        const bubble = screen.getByTestId('bubble').element().getBoundingClientRect();
        const reactions = screen.getByTestId('reactions').element().getBoundingClientRect();
        // The reactions stand half over the edge.
        const edge = (side ?? 'bottom') === 'bottom' ? bubble.bottom : bubble.top;
        expect(reactions.top).toBeLessThan(edge);
        expect(reactions.bottom).toBeGreaterThan(edge);
        const atStart = reactions.left - bubble.left < bubble.right - reactions.right;
        expect(atStart).toBe((align ?? 'end') === 'start');
      });
    }

    it('has no padding while it holds a button', async () => {
      const screen = await render(
        <Bubble>
          <BubbleContent>Hi</BubbleContent>
          <BubbleReactions data-testid='reactions'>
            <button type='button'>+1</button>
          </BubbleReactions>
        </Bubble>,
      );
      expect(getComputedStyle(screen.getByTestId('reactions').element()).paddingLeft).toBe('0px');
    });

    it('takes a padding of its caller over the one while it holds a button', async () => {
      const screen = await render(
        <Bubble>
          <BubbleContent>Hi</BubbleContent>
          <BubbleReactions className='p-1' data-testid='reactions'>
            <button type='button'>+1</button>
          </BubbleReactions>
        </Bubble>,
      );
      expect(getComputedStyle(screen.getByTestId('reactions').element()).paddingLeft).toBe('4px');
    });
  });
});
