import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '../../../src/ui/message';
import type { MessageAlign } from '../../../src/ui/message-aligns';

describe('message', () => {
  describe('MessageGroup()', () => {
    it('stacks its messages with a gap of 6 px', async () => {
      const screen = await render(
        <MessageGroup data-testid='group'>
          <Message data-testid='first'>
            <MessageContent>One</MessageContent>
          </Message>
          <Message data-testid='second'>
            <MessageContent>Two</MessageContent>
          </Message>
        </MessageGroup>,
      );
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(second.top - first.bottom).toBe(6);
    });
  });

  describe('Message()', () => {
    interface Example {
      readonly description: string;
      readonly align: MessageAlign | undefined;
      readonly expected: 'avatar first' | 'avatar last';
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'puts its avatar before its content with the align left out',
        align: undefined,
        expected: 'avatar first',
      },
      {
        description: 'puts its avatar before its content at the start',
        align: 'start',
        expected: 'avatar first',
      },
      {
        description: 'puts its avatar after its content at the end',
        align: 'end',
        expected: 'avatar last',
      },
    ];
    for (const { description, align, expected } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <Message align={align} data-testid='message'>
            <MessageAvatar data-testid='avatar'>AL</MessageAvatar>
            <MessageContent data-testid='content'>Hello</MessageContent>
          </Message>,
        );
        const message = screen.getByTestId('message').element();
        const avatar = screen.getByTestId('avatar').element().getBoundingClientRect();
        const content = screen.getByTestId('content').element().getBoundingClientRect();
        expect(message.dataset['align']).toBe(align ?? 'start');
        const [before, after] = expected === 'avatar first' ? [avatar, content] : [content, avatar];
        expect(before.right).toBeLessThanOrEqual(after.left);
      });
    }

    it('takes a direction of its caller over the one of its side', async () => {
      const screen = await render(
        <Message align='end' className='flex-row' data-testid='message'>
          <MessageAvatar data-testid='avatar'>AL</MessageAvatar>
          <MessageContent data-testid='content'>Hello</MessageContent>
        </Message>,
      );
      const avatar = screen.getByTestId('avatar').element().getBoundingClientRect();
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      expect(avatar.right).toBeLessThanOrEqual(content.left);
    });
  });

  describe('MessageAvatar()', () => {
    it('stands at the bottom of its message', async () => {
      const screen = await render(
        <Message data-testid='message'>
          <MessageAvatar data-testid='avatar'>AL</MessageAvatar>
          <MessageContent>
            <div className='h-20'>Tall</div>
          </MessageContent>
        </Message>,
      );
      const message = screen.getByTestId('message').element().getBoundingClientRect();
      const avatar = screen.getByTestId('avatar').element().getBoundingClientRect();
      expect(avatar.bottom).toBe(message.bottom);
    });

    it('moves up while its message has a footer, so that it stands by the last bubble', async () => {
      const screen = await render(
        <Message data-testid='message'>
          <MessageAvatar data-testid='avatar'>AL</MessageAvatar>
          <MessageContent>
            <div className='h-20' data-testid='bubble'>
              Tall
            </div>
            <MessageFooter>Delivered</MessageFooter>
          </MessageContent>
        </Message>,
      );
      const avatar = screen.getByTestId('avatar').element().getBoundingClientRect();
      const bubble = screen.getByTestId('bubble').element().getBoundingClientRect();
      expect(avatar.bottom).toBeLessThanOrEqual(bubble.bottom);
    });

    it('takes a position of its caller over the one beside a footer', async () => {
      const screen = await render(
        <Message data-testid='message'>
          <MessageAvatar className='translate-y-0' data-testid='avatar'>
            AL
          </MessageAvatar>
          <MessageContent>
            <div className='h-20'>Tall</div>
            <MessageFooter>Delivered</MessageFooter>
          </MessageContent>
        </Message>,
      );
      const message = screen.getByTestId('message').element().getBoundingClientRect();
      const avatar = screen.getByTestId('avatar').element().getBoundingClientRect();
      expect(avatar.bottom).toBe(message.bottom);
    });
  });

  describe('MessageContent()', () => {
    it('stands its children at the end at the end side, and at the start otherwise', async () => {
      const screen = await render(
        <>
          <Message align='start'>
            <MessageContent data-testid='start-content'>
              <div className='w-fit' data-slot='bubble' data-testid='start-child'>
                Hello
              </div>
            </MessageContent>
          </Message>
          <Message align='end'>
            <MessageContent data-testid='end-content'>
              <div className='w-fit' data-slot='bubble' data-testid='end-child'>
                Hello
              </div>
            </MessageContent>
          </Message>
        </>,
      );
      const startContent = screen.getByTestId('start-content').element().getBoundingClientRect();
      const startChild = screen.getByTestId('start-child').element().getBoundingClientRect();
      const endContent = screen.getByTestId('end-content').element().getBoundingClientRect();
      const endChild = screen.getByTestId('end-child').element().getBoundingClientRect();
      expect(startChild.left).toBe(startContent.left);
      expect(endChild.right).toBe(endContent.right);
    });

    it('takes an alignment of a child from its class over its own', async () => {
      const screen = await render(
        <Message align='end'>
          <MessageContent data-testid='content'>
            <div className='w-fit self-start' data-slot='bubble' data-testid='child'>
              Hello
            </div>
          </MessageContent>
        </Message>,
      );
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      const child = screen.getByTestId('child').element().getBoundingClientRect();
      expect(child.left).toBe(content.left);
    });

    it('takes an alignment of its children from its caller over the one of its side', async () => {
      const screen = await render(
        <Message align='end'>
          <MessageContent data-testid='content' className='items-start'>
            <div className='w-fit' data-slot='bubble' data-testid='child'>
              Hello
            </div>
          </MessageContent>
        </Message>,
      );
      const content = screen.getByTestId('content').element().getBoundingClientRect();
      const child = screen.getByTestId('child').element().getBoundingClientRect();
      expect(child.left).toBe(content.left);
    });
  });

  describe('MessageHeader() and MessageFooter()', () => {
    it('have text of 10 px in the muted color and a padding of 8 px at their sides', async () => {
      const screen = await render(
        <Message>
          <MessageContent>
            <MessageHeader data-testid='header'>Ada</MessageHeader>
            <MessageFooter data-testid='footer'>Delivered</MessageFooter>
          </MessageContent>
        </Message>,
      );
      for (const testId of ['header', 'footer']) {
        const style = getComputedStyle(screen.getByTestId(testId).element());
        expect(style.fontSize).toBe('10px');
        expect(style.paddingLeft).toBe('8px');
        expect(style.paddingRight).toBe('8px');
      }
    });

    it('lose their padding while a message has a ghost bubble', async () => {
      const screen = await render(
        <Message>
          <MessageContent>
            <MessageHeader data-testid='header'>Ada</MessageHeader>
            <div data-slot='bubble' data-variant='ghost'>
              Hello
            </div>
            <MessageFooter data-testid='footer'>Delivered</MessageFooter>
          </MessageContent>
        </Message>,
      );
      for (const testId of ['header', 'footer']) {
        expect(getComputedStyle(screen.getByTestId(testId).element()).paddingLeft).toBe('0px');
      }
    });

    it('take a padding of their caller over the one beside a ghost bubble', async () => {
      const screen = await render(
        <Message>
          <MessageContent>
            <MessageHeader className='px-4' data-testid='header'>
              Ada
            </MessageHeader>
            <div data-slot='bubble' data-variant='ghost'>
              Hello
            </div>
            <MessageFooter className='px-4' data-testid='footer'>
              Delivered
            </MessageFooter>
          </MessageContent>
        </Message>,
      );
      for (const testId of ['header', 'footer']) {
        expect(getComputedStyle(screen.getByTestId(testId).element()).paddingLeft).toBe('16px');
      }
    });

    it('has a footer that moves its text to the end at the end side', async () => {
      const screen = await render(
        <>
          <Message>
            <MessageContent>
              <MessageFooter data-testid='start-footer'>
                <span data-testid='start-text'>Delivered</span>
              </MessageFooter>
            </MessageContent>
          </Message>
          <Message align='end'>
            <MessageContent>
              <MessageFooter data-testid='end-footer'>
                <span data-testid='end-text'>Delivered</span>
              </MessageFooter>
            </MessageContent>
          </Message>
        </>,
      );
      const startFooter = screen.getByTestId('start-footer').element().getBoundingClientRect();
      const startText = screen.getByTestId('start-text').element().getBoundingClientRect();
      const endFooter = screen.getByTestId('end-footer').element().getBoundingClientRect();
      const endText = screen.getByTestId('end-text').element().getBoundingClientRect();
      expect(startText.left - startFooter.left).toBe(8);
      expect(endFooter.right - endText.right).toBe(8);
    });
  });
});
