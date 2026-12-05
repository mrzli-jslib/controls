import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../../src/ui/tooltip';
import { movePointerAway } from '../move-pointer-away';

function Info() {
  return (
    <TooltipProvider>
      <div className='p-10'>
        <Tooltip>
          <TooltipTrigger render={<Button variant='outline' />}>Info</TooltipTrigger>
          <TooltipContent>What the list shows</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

describe('tooltip', () => {
  describe('Tooltip()', () => {
    it('shows its content while the pointer rests on its trigger', async () => {
      const screen = await render(<Info />);
      await screen.getByRole('button', { name: 'Info' }).hover();
      await expect.element(screen.getByText('What the list shows')).toBeVisible();
    });

    it('shows its content while its trigger has the focus', async () => {
      await movePointerAway();
      const screen = await render(<Info />);
      await userEvent.tab();
      await expect.element(screen.getByRole('button', { name: 'Info' })).toHaveFocus();
      await expect.element(screen.getByText('What the list shows')).toBeVisible();
    });

    it('shows nothing until then', async () => {
      await movePointerAway();
      const screen = await render(<Info />);
      await expect.element(screen.getByText('What the list shows')).not.toBeInTheDocument();
    });
  });

  describe('TooltipContent()', () => {
    it('stands above its trigger', async () => {
      const screen = await render(<Info />);
      const trigger = screen.getByRole('button', { name: 'Info' });
      await trigger.hover();
      const content = screen.getByText('What the list shows');
      await expect.element(content).toBeVisible();
      const triggerBox = trigger.element().getBoundingClientRect();
      // The tooltip slides in, so its place settles when the animation ends.
      await expect
        .poll(() => content.element().getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(triggerBox.top);
    });
  });

  describe('TooltipProvider()', () => {
    it('shows the tooltips inside it at once, with no delay by default', async () => {
      await movePointerAway();
      const screen = await render(<Info />);
      await screen.getByRole('button', { name: 'Info' }).hover();
      await expect.element(screen.getByText('What the list shows'), { timeout: 200 }).toBeVisible();
    });
  });

  describe('TooltipTrigger()', () => {
    it('renders as the element its render prop gives', async () => {
      const screen = await render(<Info />);
      const trigger = screen.getByRole('button', { name: 'Info' });
      await expect.element(trigger).toHaveProperty('tagName', 'BUTTON');
      // The Button's height, which a plain trigger does not have.
      await expect.element(trigger).toHaveStyle({ height: '28px' });
    });
  });
});
