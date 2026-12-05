import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import type { ButtonSize, ButtonVariant } from '../../../src/ui/button-variants';
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  Toaster,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '../../../src/ui/toast';
import { createToastManager, useToastManager } from '../../../src/ui/toast-manager';
import { movePointerAway } from '../move-pointer-away';
import { themeColor } from '../theme-color';

// A button that shows a toast through the provider around it.
function SaveButton() {
  const { add } = useToastManager();
  return (
    <button type='button' onClick={() => add({ title: 'Saved', description: 'On the disk.' })}>
      Save
    </button>
  );
}

// The first element of a part, by its data-slot, in the toasts' portal, which
// is outside the rendered container.
function slot(name: string): HTMLElement {
  const element = document.querySelector(`[data-slot="${name}"]`);
  if (!(element instanceof HTMLElement)) {
    throw new Error(`no ${name}`);
  }
  return element;
}

interface OwnListProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly closeVariant?: ButtonVariant;
  readonly closeSize?: ButtonSize;
  readonly toastClassName?: string;
  readonly contentClassName?: string;
  readonly actionClassName?: string;
  readonly closeClassName?: string;
}

// The toasts of the provider around it, built from the parts, with an Undo
// action of its own.
function OwnList(props: OwnListProps) {
  const { toasts } = useToastManager();
  return toasts.map((toast) => (
    <Toast key={toast.id} toast={toast} className={props.toastClassName} data-testid='toast'>
      <ToastContent className={props.contentClassName} data-testid='content'>
        <ToastTitle />
        <ToastDescription />
        <ToastAction variant={props.variant} size={props.size} className={props.actionClassName}>
          Undo
        </ToastAction>
        <ToastClose
          variant={props.closeVariant}
          size={props.closeSize}
          className={props.closeClassName}
        />
      </ToastContent>
    </Toast>
  ));
}

type ToastManagerOf = ReturnType<typeof createToastManager>;

// A provider with the toasts of OwnList, which its manager shows.
function OwnToaster({
  toastManager,
  ...props
}: OwnListProps & { readonly toastManager: ToastManagerOf }) {
  return (
    <ToastProvider toastManager={toastManager}>
      <ToastPortal>
        <ToastViewport>
          <OwnList {...props} />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}

describe('toast', () => {
  describe('Toaster()', () => {
    it('shows a toast that its children add, with its title and description', async () => {
      const screen = await render(
        <Toaster>
          <SaveButton />
        </Toaster>,
      );
      await screen.getByRole('button', { name: 'Save' }).click();
      await expect.element(screen.getByText('Saved')).toBeVisible();
      await expect.element(screen.getByText('On the disk.')).toBeVisible();
    });

    it('shows a toast that its toastManager adds', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByText('Saved')).toBeVisible();
    });

    // Base UI hides the close button from assistive technology until the
    // toasts have the focus, so it is found by its label.
    it('closes a toast with its close button', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await screen.getByLabelText('Close toast').click();
      await expect.element(screen.getByText('Saved')).not.toBeInTheDocument();
    });

    it('closes a toast after its timeout', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved', timeout: 100 });
      await expect.element(screen.getByText('Saved')).toBeVisible();
      await expect.element(screen.getByText('Saved')).not.toBeInTheDocument();
    });

    it('shows the action of a toast with actionProps, which runs its onClick', async () => {
      const toasts = createToastManager();
      const onClick = vi.fn<() => void>();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Deleted', actionProps: { children: 'Undo', onClick } });
      await screen.getByRole('button', { name: 'Undo' }).click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('shows no action or title that a toast does not have', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ description: 'On the disk.' });
      await expect.element(screen.getByText('On the disk.')).toBeVisible();
      expect(document.querySelector('[data-slot="toast-action"]')).toBeNull();
      expect(document.querySelector('[data-slot="toast-title"]')).toBeNull();
    });

    it('shows no description that a toast does not have', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByText('Saved')).toBeVisible();
      expect(document.querySelector('[data-slot="toast-description"]')).toBeNull();
    });

    describe('icons', () => {
      interface Example {
        readonly type: string;
        readonly icon: string;
      }
      const EXAMPLES: readonly Example[] = [
        { type: 'success', icon: 'lucide-circle-check' },
        { type: 'info', icon: 'lucide-info' },
        { type: 'warning', icon: 'lucide-triangle-alert' },
        { type: 'error', icon: 'lucide-octagon-x' },
        { type: 'loading', icon: 'lucide-loader-circle' },
      ];
      for (const { type, icon } of EXAMPLES) {
        it(`shows the ${icon} icon for a toast of the ${type} type`, async () => {
          const toasts = createToastManager();
          const screen = await render(<Toaster toastManager={toasts} />);
          toasts.add({ title: 'Saved', type });
          await expect.element(screen.getByText('Saved')).toBeVisible();
          expect(slot('toast-icon').querySelector('svg')?.classList.contains(icon)).toBe(true);
        });
      }

      it('shows the error icon in the destructive color', async () => {
        const toasts = createToastManager();
        const screen = await render(<Toaster toastManager={toasts} />);
        toasts.add({ title: 'Failed', type: 'error' });
        await expect.element(screen.getByText('Failed')).toBeVisible();
        const svg = slot('toast-icon').querySelector('svg');
        expect(svg === null ? undefined : getComputedStyle(svg).color).toBe(
          themeColor('--destructive'),
        );
      });

      it('shows no icon for a toast without a type', async () => {
        const toasts = createToastManager();
        const screen = await render(<Toaster toastManager={toasts} />);
        toasts.add({ title: 'Saved' });
        await expect.element(screen.getByText('Saved')).toBeVisible();
        expect(document.querySelector('[data-slot="toast-icon"]')).toBeNull();
      });
    });
  });

  describe('ToastViewport()', () => {
    it('stands at the bottom of the page, 16 px from its edges', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByText('Saved')).toBeVisible();
      const viewport = slot('toast-viewport').getBoundingClientRect();
      expect(viewport.bottom).toBe(window.innerHeight - 16);
      expect(viewport.left).toBe(16);
      expect(viewport.right).toBe(window.innerWidth - 16);
    });
  });

  describe('Toast()', () => {
    it('has a border in the theme color', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByText('Saved')).toBeVisible();
      const style = getComputedStyle(slot('toast'));
      expect(style.borderTopWidth).toBe('1px');
      expect(style.borderTopColor).toBe(themeColor('--border'));
    });

    it('takes a width of its caller over its own', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} toastClassName='w-40' />);
      toasts.add({ title: 'Saved' });
      const toast = screen.getByTestId('toast');
      await expect.element(toast).toBeVisible();
      expect(toast.element().getBoundingClientRect().width).toBe(160);
    });
  });

  describe('ToastContent()', () => {
    it('has a padding of 12 px', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByTestId('content')).toHaveStyle({ padding: '12px' });
    });

    it('takes a padding of its caller over its own', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} contentClassName='p-1' />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByTestId('content')).toHaveStyle({ padding: '4px' });
    });
  });

  describe('ToastAction()', () => {
    it('is a small outlined button with the look and size left out', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} />);
      toasts.add({ title: 'Deleted' });
      const undo = screen.getByRole('button', { name: 'Undo' });
      await expect.element(undo).toBeVisible();
      expect(undo.element().getBoundingClientRect().height).toBe(24);
      expect(getComputedStyle(undo.element()).borderTopColor).toBe(themeColor('--border'));
    });

    it('takes the look and size of its variant and size', async () => {
      await movePointerAway();
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} variant='default' size='lg' />);
      toasts.add({ title: 'Deleted' });
      const undo = screen.getByRole('button', { name: 'Undo' });
      await expect.element(undo).toBeVisible();
      expect(undo.element().getBoundingClientRect().height).toBe(32);
      expect(getComputedStyle(undo.element()).backgroundColor).toBe(themeColor('--primary'));
    });

    it('gives a width of its caller to its button', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} actionClassName='w-24' />);
      toasts.add({ title: 'Deleted' });
      const undo = screen.getByRole('button', { name: 'Undo' });
      await expect.element(undo).toBeVisible();
      expect(undo.element().getBoundingClientRect().width).toBe(96);
    });

    it('throws for a variant that is not one of BUTTON_VARIANTS', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} />);
      toasts.add({ title: 'Deleted' });
      await expect.element(screen.getByRole('button', { name: 'Undo' })).toBeVisible();
      const call = async () => {
        await screen.rerender(
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          <OwnToaster toastManager={toasts} variant={'loud' as ButtonVariant} />,
        );
      };
      await expect(call()).rejects.toThrow(
        new Error(
          `'options.variant' must be one of default, outline, secondary, ghost, destructive, link, got "loud"`,
        ),
      );
    });
  });

  describe('ToastClose()', () => {
    it('is labeled Close toast, and closes its toast', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await screen.getByLabelText('Close toast').click();
      await expect.element(screen.getByText('Saved')).not.toBeInTheDocument();
    });

    it('takes the look and size of its variant and size, and the classes of its caller', async () => {
      const toasts = createToastManager();
      const screen = await render(
        <OwnToaster
          toastManager={toasts}
          closeVariant='outline'
          closeSize='icon'
          closeClassName='size-8'
        />,
      );
      toasts.add({ title: 'Saved' });
      const close = screen.getByLabelText('Close toast');
      await expect.element(close).toBeInTheDocument();
      expect(close.element().getBoundingClientRect().width).toBe(32);
      expect(getComputedStyle(close.element()).borderTopColor).toBe(themeColor('--border'));
      // The icon size gives its X 14 px, where the default icon-sm gives 12.
      expect(close.element().querySelector('svg')?.getBoundingClientRect().width).toBe(14);
    });

    it('throws for a size that is not one of BUTTON_SIZES', async () => {
      const toasts = createToastManager();
      const screen = await render(<OwnToaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      await expect.element(screen.getByLabelText('Close toast')).toBeInTheDocument();
      const call = async () => {
        await screen.rerender(
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          <OwnToaster toastManager={toasts} closeSize={'huge' as ButtonSize} />,
        );
      };
      await expect(call()).rejects.toThrow(
        new Error(
          `'options.size' must be one of default, xs, sm, lg, icon, icon-xs, icon-sm, icon-lg, got "huge"`,
        ),
      );
    });

    it('is a 24 px square with an X, in the ghost look', async () => {
      await movePointerAway();
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      const close = screen.getByLabelText('Close toast');
      await expect.element(close).toBeInTheDocument();
      const rect = close.element().getBoundingClientRect();
      expect(rect.width).toBe(24);
      expect(rect.height).toBe(24);
      expect(close.element().querySelector('svg')?.classList.contains('lucide-x')).toBe(true);
      expect(getComputedStyle(close.element()).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    });
  });

  describe('ToastTitle()', () => {
    it('shows the title of its toast in 14 px text', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved' });
      const title = screen.getByText('Saved');
      await expect.element(title).toBeVisible();
      expect(getComputedStyle(title.element()).fontSize).toBe('14px');
    });
  });

  describe('ToastDescription()', () => {
    it('shows the description of its toast in the muted color', async () => {
      const toasts = createToastManager();
      const screen = await render(<Toaster toastManager={toasts} />);
      toasts.add({ title: 'Saved', description: 'On the disk.' });
      const description = screen.getByText('On the disk.');
      await expect.element(description).toBeVisible();
      expect(getComputedStyle(description.element()).color).toBe(themeColor('--muted-foreground'));
    });
  });
});
