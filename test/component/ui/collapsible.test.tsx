import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { Button } from '../../../src/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../../src/ui/collapsible';

interface DetailsProps {
  readonly defaultOpen?: boolean;
  readonly disabled?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
}

function Details({ defaultOpen, disabled, onOpenChange }: DetailsProps) {
  return (
    <Collapsible defaultOpen={defaultOpen} disabled={disabled} onOpenChange={onOpenChange}>
      <CollapsibleTrigger render={<Button variant='ghost' />}>Details</CollapsibleTrigger>
      <CollapsibleContent>Bought at 182.40.</CollapsibleContent>
    </Collapsible>
  );
}

describe('collapsible', () => {
  describe('Collapsible()', () => {
    it('hides its content until its trigger is clicked, and hides it again on the next click', async () => {
      const screen = await render(<Details />);
      const trigger = screen.getByRole('button', { name: 'Details' });
      await expect.element(screen.getByText('Bought at 182.40.')).not.toBeInTheDocument();
      await trigger.click();
      await expect.element(screen.getByText('Bought at 182.40.')).toBeVisible();
      await trigger.click();
      await expect.element(screen.getByText('Bought at 182.40.')).not.toBeInTheDocument();
    });

    it('shows its content from the start with defaultOpen', async () => {
      const screen = await render(<Details defaultOpen />);
      await expect.element(screen.getByText('Bought at 182.40.')).toBeVisible();
    });

    it('opens and closes as open says', async () => {
      const screen = await render(
        <Collapsible open>
          <CollapsibleContent>Bought at 182.40.</CollapsibleContent>
        </Collapsible>,
      );
      await expect.element(screen.getByText('Bought at 182.40.')).toBeVisible();
      await screen.rerender(
        <Collapsible open={false}>
          <CollapsibleContent>Bought at 182.40.</CollapsibleContent>
        </Collapsible>,
      );
      await expect.element(screen.getByText('Bought at 182.40.')).not.toBeInTheDocument();
    });

    it('calls onOpenChange with whether it opens', async () => {
      const onOpenChange = vi.fn<(open: boolean) => void>();
      const screen = await render(<Details onOpenChange={onOpenChange} />);
      await screen.getByRole('button', { name: 'Details' }).click();
      expect(onOpenChange.mock.calls[0]?.[0]).toBe(true);
    });

    it('ignores its trigger while it is disabled', async () => {
      const screen = await render(<Details disabled />);
      await screen.getByRole('button', { name: 'Details' }).click({ force: true });
      await expect.element(screen.getByText('Bought at 182.40.')).not.toBeInTheDocument();
    });
  });

  describe('CollapsibleTrigger()', () => {
    it('says whether its content is shown', async () => {
      const screen = await render(<Details />);
      const trigger = screen.getByRole('button', { name: 'Details' });
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
      await trigger.click();
      await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('CollapsibleContent()', () => {
    it('stays in the page while it is hidden with keepMounted', async () => {
      const screen = await render(
        <Collapsible>
          <CollapsibleTrigger>Details</CollapsibleTrigger>
          <CollapsibleContent keepMounted>Bought at 182.40.</CollapsibleContent>
        </Collapsible>,
      );
      const content = screen.getByText('Bought at 182.40.');
      await expect.element(content).toBeInTheDocument();
      await expect.element(content).not.toBeVisible();
    });
  });
});
