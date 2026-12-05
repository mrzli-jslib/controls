import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Sidebar, SidebarProvider } from '../../../src/ui/sidebar';
import { useSidebar } from '../../../src/ui/sidebar-context';

// The sidebar is a sheet below 768 px, and Vitest's browser page is 414 px
// wide, so the tests of a wide screen widen it first, and this puts it back.
beforeEach(async () => {
  await page.viewport(1024, 768);
});

afterEach(async () => {
  await page.viewport(414, 896);
});

// Shows the provider's state, with a button of the app's own that toggles it.
function SidebarState() {
  const { state, open, openMobile, isMobile, toggleSidebar } = useSidebar();
  return (
    <div>
      <span data-testid='state'>{`${state} ${String(open)} ${String(openMobile)} ${String(isMobile)}`}</span>
      <button type='button' onClick={toggleSidebar}>
        Menu
      </button>
    </div>
  );
}

describe('sidebar-context', () => {
  describe('useSidebar()', () => {
    describe('valid', () => {
      it('gives the state of the provider and a function that toggles it', async () => {
        const screen = await render(
          <SidebarProvider>
            <Sidebar />
            <SidebarState />
          </SidebarProvider>,
        );
        const state = screen.getByTestId('state');
        await expect.element(state).toHaveTextContent('expanded true false false');
        await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
        await expect.element(state).toHaveTextContent('collapsed false false false');
      });

      it('toggles the sheet on a narrow screen', async () => {
        await page.viewport(414, 896);
        const screen = await render(
          <SidebarProvider>
            <SidebarState />
          </SidebarProvider>,
        );
        const state = screen.getByTestId('state');
        await expect.element(state).toHaveTextContent('expanded true false true');
        await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
        await expect.element(state).toHaveTextContent('expanded true true true');
      });
    });

    describe('throws', () => {
      it('outside a SidebarProvider', async () => {
        const call = async () => {
          await render(<SidebarState />);
        };
        await expect(call()).rejects.toThrow(
          new Error('useSidebar must be used within a SidebarProvider'),
        );
      });
    });
  });
});
