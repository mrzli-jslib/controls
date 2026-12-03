import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '../../../src/ui/alert';

describe('alert', () => {
  describe('Alert()', () => {
    it('has the role alert, with its title and description', async () => {
      const screen = await render(
        <Alert>
          <AlertTitle>The save failed</AlertTitle>
          <AlertDescription>Check the connection.</AlertDescription>
        </Alert>,
      );
      const alert = screen.getByRole('alert');
      await expect.element(alert).toHaveTextContent('The save failedCheck the connection.');
    });

    it('gives the destructive look the destructive color', async () => {
      const screen = await render(
        <>
          <Alert data-testid='plain'>A</Alert>
          <Alert data-testid='bad' variant='destructive'>
            B
          </Alert>
        </>,
      );
      const plain = getComputedStyle(screen.getByTestId('plain').element()).color;
      const bad = getComputedStyle(screen.getByTestId('bad').element()).color;
      expect(bad).not.toBe(plain);
    });

    it('puts an icon in a column of its own', async () => {
      const screen = await render(
        <Alert>
          <svg data-testid='icon' />
          <AlertTitle>Title</AlertTitle>
        </Alert>,
      );
      const icon = screen.getByTestId('icon').element().getBoundingClientRect();
      const title = screen.getByText('Title').element().getBoundingClientRect();
      expect(title.left).toBeGreaterThanOrEqual(icon.right);
    });

    it('has the default look when the look is left out', async () => {
      const screen = await render(
        <>
          <Alert data-testid='left-out'>A</Alert>
          <Alert data-testid='default' variant='default'>
            B
          </Alert>
        </>,
      );
      const leftOut = screen.getByTestId('left-out').element().className;
      expect(leftOut).toBe(screen.getByTestId('default').element().className);
    });

    it('merges a class of className over its own', async () => {
      const screen = await render(<Alert className='w-96'>A</Alert>);
      const alert = screen.getByRole('alert').element();
      expect(alert.classList.contains('w-96')).toBe(true);
      expect(alert.classList.contains('w-full')).toBe(false);
    });
  });

  describe('AlertAction()', () => {
    it('stands at the top right of the alert', async () => {
      const screen = await render(
        <Alert data-testid='alert' className='w-80'>
          <AlertTitle>Title</AlertTitle>
          <AlertAction data-testid='action'>Retry</AlertAction>
        </Alert>,
      );
      const alert = screen.getByTestId('alert').element().getBoundingClientRect();
      const action = screen.getByTestId('action').element().getBoundingClientRect();
      expect(alert.right - action.right).toBe(9);
      expect(action.top - alert.top).toBeLessThan(10);
    });
  });
});
