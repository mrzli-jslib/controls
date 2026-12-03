import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Toast, ToastProvider, ToastTitle, ToastViewport } from '../../../src/ui/toast';
import { createToastManager, useToastManager } from '../../../src/ui/toast-manager';

// The titles of the toasts of the provider around it.
function Titles() {
  const { toasts } = useToastManager();
  return toasts.map((toast) => (
    <Toast key={toast.id} toast={toast}>
      <ToastTitle />
    </Toast>
  ));
}

// A button that shows a toast, and the number of toasts, through the provider
// around it.
function AddButton() {
  const { add, toasts } = useToastManager();
  return (
    <button type='button' onClick={() => add({ title: 'Saved' })}>
      {`Toasts: ${toasts.length}`}
    </button>
  );
}

describe('toast-manager', () => {
  describe('createToastManager()', () => {
    it('shows a toast that it adds in the provider that has it', async () => {
      const toasts = createToastManager();
      const screen = await render(
        <ToastProvider toastManager={toasts}>
          <ToastViewport>
            <Titles />
          </ToastViewport>
        </ToastProvider>,
      );
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByText('Saved')).toBeVisible();
    });

    it('closes a toast by the id that add gives', async () => {
      const toasts = createToastManager();
      const screen = await render(
        <ToastProvider toastManager={toasts}>
          <ToastViewport>
            <Titles />
          </ToastViewport>
        </ToastProvider>,
      );
      const id = toasts.add({ title: 'Saved', timeout: 0 });
      await expect.element(screen.getByText('Saved')).toBeVisible();
      toasts.close(id);
      await expect.element(screen.getByText('Saved')).not.toBeInTheDocument();
    });

    it('changes a toast by the id that add gives', async () => {
      const toasts = createToastManager();
      const screen = await render(
        <ToastProvider toastManager={toasts}>
          <ToastViewport>
            <Titles />
          </ToastViewport>
        </ToastProvider>,
      );
      const id = toasts.add({ title: 'Saving', timeout: 0 });
      await expect.element(screen.getByText('Saving')).toBeVisible();
      toasts.update(id, { title: 'Saved' });
      await expect.element(screen.getByText('Saved')).toBeVisible();
    });
  });

  describe('useToastManager()', () => {
    it('adds a toast to the provider around it, and gives its toasts', async () => {
      const screen = await render(
        <ToastProvider>
          <AddButton />
          <ToastViewport>
            <Titles />
          </ToastViewport>
        </ToastProvider>,
      );
      await screen.getByRole('button', { name: 'Toasts: 0' }).click();
      await expect.element(screen.getByText('Saved')).toBeVisible();
      await expect.element(screen.getByRole('button', { name: 'Toasts: 1' })).toBeVisible();
    });
  });
});
