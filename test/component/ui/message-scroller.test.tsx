import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '../../../src/ui/message-scroller';
import type { MessageScrollerButtonDirection } from '../../../src/ui/message-scroller-directions';
import {
  type MessageScrollerCommands,
  useMessageScroller,
} from '../../../src/ui/use-message-scroller';

const MESSAGES = Array.from({ length: 20 }, (_value, index) => `Message ${index + 1}`);

interface TranscriptProps {
  readonly start?: boolean;
  readonly buttonDirection?: MessageScrollerButtonDirection;
  readonly buttonClassName?: string;
  readonly children?: ReactNode;
}

// Twenty messages, 40 px tall each, in a box 200 px tall.
function Transcript({
  start = false,
  buttonDirection,
  buttonClassName,
  children,
}: TranscriptProps): ReactNode {
  return (
    <div style={{ height: 200, width: 240 }}>
      <MessageScrollerProvider defaultScrollPosition={start ? 'start' : 'end'}>
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent>
              {MESSAGES.map((message, index) => (
                <MessageScrollerItem key={message} messageId={String(index + 1)}>
                  <div style={{ height: 40 }}>{message}</div>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction={buttonDirection} className={buttonClassName} />
          {children}
        </MessageScroller>
      </MessageScrollerProvider>
    </div>
  );
}

interface CommandsProbeProps {
  readonly onCommands: (commands: MessageScrollerCommands) => void;
}

// Hands the provider's commands to the test.
function CommandsProbe({ onCommands }: CommandsProbeProps): ReactNode {
  onCommands(useMessageScroller());
  return undefined;
}

function viewportOf(screen: {
  readonly getByRole: (role: 'region') => { element: () => Element };
}): Element {
  return screen.getByRole('region').element();
}

function isAtEnd(viewport: Element): boolean {
  return Math.abs(viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop) <= 1;
}

describe('message-scroller', () => {
  describe('MessageScrollerViewport()', () => {
    it('is a region named Messages that holds a log', async () => {
      const screen = await render(<Transcript />);
      await expect.element(screen.getByRole('region', { name: 'Messages' })).toBeInTheDocument();
      await expect.element(screen.getByRole('log')).toBeInTheDocument();
    });

    it('starts at the latest message', async () => {
      const screen = await render(<Transcript />);
      await expect.poll(() => isAtEnd(viewportOf(screen))).toBe(true);
    });

    it('starts at the first message with defaultScrollPosition start', async () => {
      const screen = await render(<Transcript start />);
      await expect.element(screen.getByText('Message 1')).toBeVisible();
      expect(viewportOf(screen).scrollTop).toBe(0);
    });
  });

  describe('MessageScrollerContent()', () => {
    it('stands its messages 12 px apart', async () => {
      const screen = await render(<Transcript start />);
      // An item is 160 px tall until the browser first draws it, through its
      // contain-intrinsic-size, so the gap is measured between the items.
      const first = screen.getByText('Message 1').element().parentElement;
      const second = screen.getByText('Message 2').element().parentElement;
      await expect
        .poll(() => {
          const top = second?.getBoundingClientRect().top ?? 0;
          return top - (first?.getBoundingClientRect().bottom ?? 0);
        })
        .toBe(12);
    });
  });

  describe('MessageScrollerButton()', () => {
    it('is hidden while the viewport is at its end', async () => {
      const screen = await render(<Transcript />);
      const button = screen.getByRole('button', { name: 'Scroll to end', includeHidden: true });
      await expect.element(button).toHaveAttribute('data-active', 'false');
    });

    it('scrolls to the latest message', async () => {
      const screen = await render(<Transcript start />);
      const button = screen.getByRole('button', { name: 'Scroll to end' });
      await expect.element(button).toHaveAttribute('data-active', 'true');
      await userEvent.click(button);
      await expect.poll(() => isAtEnd(viewportOf(screen))).toBe(true);
    });

    interface Example {
      readonly description: string;
      readonly direction: MessageScrollerButtonDirection;
      readonly start: boolean;
      readonly name: string;
      readonly expected: 'top' | 'bottom';
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'stands 8 px above the bottom toward the end',
        direction: 'end',
        start: true,
        name: 'Scroll to end',
        expected: 'bottom',
      },
      {
        description: 'stands 8 px below the top toward the start',
        direction: 'start',
        start: false,
        name: 'Scroll to start',
        expected: 'top',
      },
    ];
    for (const { description, direction, start, name, expected } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(<Transcript start={start} buttonDirection={direction} />);
        const button = screen.getByRole('button', { name });
        await expect.element(button).toHaveAttribute('data-active', 'true');
        await expect.element(button).toHaveAttribute('data-direction', direction);
        const frame = viewportOf(screen).getBoundingClientRect();
        await expect
          .poll(() => {
            const box = button.element().getBoundingClientRect();
            return expected === 'top' ? box.top - frame.top : frame.bottom - box.bottom;
          })
          .toBe(8);
      });
    }

    it('takes a place of its caller over its own', async () => {
      const screen = await render(<Transcript start buttonClassName='bottom-0' />);
      const button = screen.getByRole('button', { name: 'Scroll to end' });
      await expect.element(button).toHaveAttribute('data-active', 'true');
      const frame = viewportOf(screen).getBoundingClientRect();
      await expect
        .poll(() => frame.bottom - button.element().getBoundingClientRect().bottom)
        .toBe(0);
    });
  });

  describe('MessageScrollerProvider()', () => {
    it('gives commands that scroll to a message', async () => {
      const onCommands = vi.fn<(commands: MessageScrollerCommands) => void>();
      const screen = await render(
        <Transcript start>
          <CommandsProbe onCommands={onCommands} />
        </Transcript>,
      );
      const commands = onCommands.mock.lastCall?.[0];
      expect(commands?.scrollToMessage('15')).toBe(true);
      await expect.poll(() => viewportOf(screen).scrollTop).toBeGreaterThan(0);
    });
  });
});
