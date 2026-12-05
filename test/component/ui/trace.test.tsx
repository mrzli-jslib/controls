import { Search } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../../../src/ui/trace';
import type { TraceStatus } from '../../../src/ui/trace-statuses';

// The chevron after the line in a trigger.
function chevronOf(trigger: Element): Element {
  const chevron = trigger.querySelector('[data-slot=trace-icon]');
  if (chevron === null) {
    throw new Error('The trigger has no chevron');
  }
  return chevron;
}

describe('trace', () => {
  describe('Trace()', () => {
    it('stacks its lines with a gap of 4 px', async () => {
      const screen = await render(
        <Trace>
          <TraceLine data-testid='first'>One</TraceLine>
          <TraceLine data-testid='second'>Two</TraceLine>
        </Trace>,
      );
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(second.top - first.bottom).toBe(4);
    });

    it('shows a focus ring around a link that holds a line, when it has the keyboard focus', async () => {
      const screen = await render(
        <Trace>
          <a href='#plums'>
            <TraceLine>Plums</TraceLine>
          </a>
        </Trace>,
      );
      const link = screen.getByRole('link', { name: 'Plums' });
      expect(getComputedStyle(link.element()).boxShadow).toBe('none');
      link.element().focus();
      await expect.poll(() => getComputedStyle(link.element()).boxShadow).not.toBe('none');
    });

    it('takes a class of a link that holds a line over its own', async () => {
      const screen = await render(
        <Trace>
          <a href='#plums' className='block rounded-none'>
            <TraceLine>Plums</TraceLine>
          </a>
        </Trace>,
      );
      const style = getComputedStyle(screen.getByRole('link', { name: 'Plums' }).element());
      expect([style.display, style.borderTopLeftRadius]).toEqual(['block', '0px']);
    });
  });

  describe('TraceLine()', () => {
    it('shows its icon, title and description in a row of muted text, with a gap of 8 px', async () => {
      const screen = await render(
        <TraceLine data-testid='line'>
          <TraceIcon data-testid='icon'>
            <Search />
          </TraceIcon>
          <TraceTitle>Looked up the plums</TraceTitle>
          <TraceDescription>1.2 s</TraceDescription>
        </TraceLine>,
      );
      const icon = screen.getByTestId('icon').element().getBoundingClientRect();
      const title = screen.getByText('Looked up the plums').element().getBoundingClientRect();
      const description = screen.getByText('1.2 s').element().getBoundingClientRect();
      expect(title.left - icon.right).toBe(8);
      expect(description.left - title.right).toBe(8);
      expect(getComputedStyle(screen.getByTestId('line').element()).fontSize).toBe('12px');
    });

    it('sets its status as a data attribute, which is there only when the status is', async () => {
      const screen = await render(
        <>
          <TraceLine data-testid='plain' />
          <TraceLine data-testid='set' status='running' />
        </>,
      );
      expect(screen.getByTestId('plain').element().hasAttribute('data-status')).toBe(false);
      expect(screen.getByTestId('set').element().dataset['status']).toBe('running');
    });

    describe('statuses', () => {
      interface Example {
        readonly description: string;
        readonly status: TraceStatus | undefined;
        readonly opacity: string;
        readonly destructive: boolean;
        readonly pulses: boolean;
      }
      const EXAMPLES: readonly Example[] = [
        {
          description: 'is plain without a status',
          status: undefined,
          opacity: '1',
          destructive: false,
          pulses: false,
        },
        {
          description: 'pulses its title while running',
          status: 'running',
          opacity: '1',
          destructive: false,
          pulses: true,
        },
        {
          description: 'is in the destructive color on error',
          status: 'error',
          opacity: '1',
          destructive: true,
          pulses: false,
        },
        {
          description: 'is dimmed while pending',
          status: 'pending',
          opacity: '0.6',
          destructive: false,
          pulses: false,
        },
      ];
      for (const { description, status, opacity, destructive, pulses } of EXAMPLES) {
        it(description, async () => {
          const screen = await render(
            <>
              <TraceLine data-testid='plain'>
                <TraceTitle>Plain</TraceTitle>
              </TraceLine>
              <TraceLine status={status} data-testid='line'>
                <TraceTitle>Title</TraceTitle>
              </TraceLine>
            </>,
          );
          const line = getComputedStyle(screen.getByTestId('line').element());
          const plain = getComputedStyle(screen.getByTestId('plain').element());
          expect(line.opacity).toBe(opacity);
          expect(line.color !== plain.color).toBe(destructive);
          expect(
            getComputedStyle(screen.getByText('Title').element()).animationName !== 'none',
          ).toBe(pulses);
        });
      }
    });

    it('takes a color of its caller over the one of its status', async () => {
      const screen = await render(
        <TraceLine status='error' className='text-black' data-testid='line'>
          Plums
        </TraceLine>,
      );
      expect(getComputedStyle(screen.getByTestId('line').element()).color).toBe('rgb(0, 0, 0)');
    });

    it('has a pointer, and the foreground color on hover, in a link', async () => {
      const screen = await render(
        <a href='#plums'>
          <TraceLine data-testid='line'>Plums</TraceLine>
        </a>,
      );
      const line = screen.getByTestId('line');
      const before = getComputedStyle(line.element()).color;
      expect(getComputedStyle(line.element()).cursor).toBe('pointer');
      await line.hover();
      await expect.poll(() => getComputedStyle(line.element()).color).not.toBe(before);
    });

    it('has the default cursor outside a link or a button', async () => {
      const screen = await render(<TraceLine data-testid='line'>Plums</TraceLine>);
      expect(getComputedStyle(screen.getByTestId('line').element()).cursor).not.toBe('pointer');
    });
  });

  describe('TraceIcon()', () => {
    it('is 14 px wide and hidden from assistive technology', async () => {
      const screen = await render(
        <TraceLine>
          <TraceIcon data-testid='icon'>
            <Search data-testid='svg' />
          </TraceIcon>
        </TraceLine>,
      );
      const icon = screen.getByTestId('icon').element();
      expect(icon.getAttribute('aria-hidden')).toBe('true');
      expect(icon.getBoundingClientRect().width).toBe(14);
      expect(screen.getByTestId('svg').element().getBoundingClientRect().width).toBe(14);
    });

    it('stands 4 px closer to a title that is before it', async () => {
      const screen = await render(
        <TraceLine>
          <TraceTitle>Plums</TraceTitle>
          <TraceIcon data-testid='icon' />
        </TraceLine>,
      );
      const title = screen.getByText('Plums').element().getBoundingClientRect();
      const icon = screen.getByTestId('icon').element().getBoundingClientRect();
      expect(icon.left - title.right).toBe(4);
    });

    it('takes a margin of its caller over the one after a title', async () => {
      const screen = await render(
        <TraceLine>
          <TraceTitle>Plums</TraceTitle>
          <TraceIcon className='ml-2' data-testid='icon' />
        </TraceLine>,
      );
      expect(getComputedStyle(screen.getByTestId('icon').element()).marginLeft).toBe('8px');
    });
  });

  describe('TraceTitle()', () => {
    it('ends with an ellipsis when it does not fit', async () => {
      const screen = await render(
        <div style={{ width: 100 }}>
          <TraceLine>
            <TraceTitle>{'a-very-long-title '.repeat(5)}</TraceTitle>
          </TraceLine>
        </div>,
      );
      const style = getComputedStyle(screen.getByText(/a-very-long-title/).element());
      expect([style.textOverflow, style.whiteSpace]).toEqual(['ellipsis', 'nowrap']);
    });
  });

  describe('TraceCollapsible()', () => {
    it('opens and closes its content when its trigger is pressed', async () => {
      const screen = await render(
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceTitle>Looked up the plums</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
        </TraceCollapsible>,
      );
      const trigger = screen.getByRole('button', { name: 'Looked up the plums' });
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect.element(screen.getByText('Found three kinds.')).not.toBeInTheDocument();
      await trigger.click();
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect.element(screen.getByText('Found three kinds.')).toBeVisible();
      await trigger.click();
      await expect.element(screen.getByText('Found three kinds.')).not.toBeInTheDocument();
    });

    it('is open with open, and tells onOpenChange when its trigger is pressed', async () => {
      const onOpenChange = vi.fn<(open: boolean, details: unknown) => void>();
      const screen = await render(
        <TraceCollapsible open onOpenChange={onOpenChange}>
          <TraceCollapsibleTrigger>Plums</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
        </TraceCollapsible>,
      );
      await expect.element(screen.getByText('Found three kinds.')).toBeVisible();
      await screen.getByRole('button', { name: 'Plums' }).click();
      expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    });

    it('is open from the start with defaultOpen', async () => {
      const screen = await render(
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>Plums</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
        </TraceCollapsible>,
      );
      await expect.element(screen.getByText('Found three kinds.')).toBeVisible();
    });

    it('takes a class of its caller over its own', async () => {
      const screen = await render(
        <TraceCollapsible className='w-40' data-testid='collapsible'>
          <TraceCollapsibleTrigger>Plums</TraceCollapsibleTrigger>
        </TraceCollapsible>,
      );
      expect(screen.getByTestId('collapsible').element().getBoundingClientRect().width).toBe(160);
    });
  });

  describe('TraceCollapsibleTrigger()', () => {
    it('turns its chevron a quarter while open', async () => {
      const screen = await render(
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine>Plums</TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
        </TraceCollapsible>,
      );
      const trigger = screen.getByRole('button', { name: 'Plums' });
      const chevron = chevronOf(trigger.element());
      expect(getComputedStyle(chevron).rotate).toBe('none');
      await trigger.click();
      await expect.poll(() => getComputedStyle(chevron).rotate).toBe('90deg');
    });

    it('is in the destructive color when its line has failed', async () => {
      const screen = await render(
        <TraceCollapsible>
          <TraceCollapsibleTrigger>
            <TraceLine status='error'>Plums</TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsible>
            <TraceCollapsibleTrigger data-testid='plain'>Pears</TraceCollapsibleTrigger>
          </TraceCollapsible>
        </TraceCollapsible>,
      );
      const failed = getComputedStyle(screen.getByRole('button', { name: 'Plums' }).element());
      const plain = getComputedStyle(screen.getByTestId('plain').element());
      expect(failed.color).not.toBe(plain.color);
    });

    it('stays in the destructive color on hover when its line has failed', async () => {
      // Without the transition, the color on hover shows at once.
      const screen = await render(
        <>
          <TraceCollapsible>
            <TraceCollapsibleTrigger className='transition-none'>
              <TraceLine status='error'>Plums</TraceLine>
            </TraceCollapsibleTrigger>
          </TraceCollapsible>
          <TraceCollapsible>
            <TraceCollapsibleTrigger className='transition-none'>Pears</TraceCollapsibleTrigger>
          </TraceCollapsible>
        </>,
      );
      const failed = screen.getByRole('button', { name: 'Plums' });
      const plain = screen.getByRole('button', { name: 'Pears' });
      const failedBefore = getComputedStyle(failed.element()).color;
      const plainBefore = getComputedStyle(plain.element()).color;
      await plain.hover();
      expect(getComputedStyle(plain.element()).color).not.toBe(plainBefore);
      await failed.hover();
      expect(getComputedStyle(failed.element()).color).toBe(failedBefore);
    });

    it('takes a color of its caller over the one of a failed line', async () => {
      const screen = await render(
        <>
          <TraceCollapsible>
            <TraceCollapsibleTrigger className='text-primary'>
              <TraceLine status='error'>Plums</TraceLine>
            </TraceCollapsibleTrigger>
          </TraceCollapsible>
          <span className='text-primary' data-testid='primary'>
            Pears
          </span>
        </>,
      );
      const trigger = getComputedStyle(screen.getByRole('button', { name: 'Plums' }).element());
      const primary = getComputedStyle(screen.getByTestId('primary').element());
      expect(trigger.color).toBe(primary.color);
    });
  });

  describe('TraceCollapsibleContent()', () => {
    it('has a line at its start, and takes its className on its block', async () => {
      const screen = await render(
        <TraceCollapsible defaultOpen>
          <TraceCollapsibleTrigger>Plums</TraceCollapsibleTrigger>
          <TraceCollapsibleContent className='text-black'>
            Found three kinds.
          </TraceCollapsibleContent>
        </TraceCollapsible>,
      );
      const block = screen.getByText('Found three kinds.').element();
      expect(block.dataset['slot']).toBe('trace-collapsible-content-inner');
      expect(getComputedStyle(block).borderLeftWidth).toBe('1px');
      expect(getComputedStyle(block).color).toBe('rgb(0, 0, 0)');
    });
  });
});
