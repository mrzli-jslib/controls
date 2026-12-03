import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from '../../../src/ui/progress';

describe('progress', () => {
  describe('Progress()', () => {
    it('is named by its label, and has its value', async () => {
      const screen = await render(
        <Progress value={40} className='w-64'>
          <ProgressLabel>Uploading</ProgressLabel>
          <ProgressValue />
        </Progress>,
      );
      const bar = screen.getByRole('progressbar', { name: 'Uploading' });
      await expect.element(bar).toHaveAttribute('aria-valuenow', '40');
      await expect.element(screen.getByText('40%')).toBeVisible();
    });

    it('fills the track in proportion to the value', async () => {
      const screen = await render(
        <Progress value={25} className='w-64' aria-label='Upload' data-testid='bar' />,
      );
      const bar = screen.getByTestId('bar').element();
      const track = bar.querySelector('[data-slot="progress-track"]');
      const indicator = bar.querySelector('[data-slot="progress-indicator"]');
      expect(track).not.toBeNull();
      expect(indicator).not.toBeNull();
      expect(indicator?.getBoundingClientRect().width).toBe(
        (track?.getBoundingClientRect().width ?? 0) / 4,
      );
    });

    it('has no value while it is indeterminate', async () => {
      // Base UI documents a null value as the indeterminate bar.
      // oxlint-disable-next-line unicorn/no-null
      const screen = await render(<Progress value={null} aria-label='Upload' />);
      const bar = screen.getByRole('progressbar', { name: 'Upload' });
      await expect.element(bar).not.toHaveAttribute('aria-valuenow');
    });

    it('follows min and max', async () => {
      const screen = await render(
        <Progress value={5} min={0} max={20} aria-label='Upload' className='w-64' />,
      );
      const bar = screen.getByRole('progressbar', { name: 'Upload' });
      await expect.element(bar).toHaveAttribute('aria-valuemax', '20');
    });

    it('merges a class of className over its own', async () => {
      const screen = await render(<Progress value={1} aria-label='U' className='gap-6' />);
      const bar = screen.getByRole('progressbar').element();
      expect(bar.classList.contains('gap-6')).toBe(true);
      expect(bar.classList.contains('gap-2')).toBe(false);
    });
  });

  describe('ProgressValue()', () => {
    it('shows what its child function returns', async () => {
      const screen = await render(
        <Progress value={40} aria-label='Upload'>
          <ProgressValue>{(formatted) => `${formatted} done`}</ProgressValue>
        </Progress>,
      );
      await expect.element(screen.getByText('40% done')).toBeVisible();
    });
  });

  describe('ProgressLabel()', () => {
    it('merges a class of className over its own', async () => {
      const screen = await render(
        <Progress value={1}>
          <ProgressLabel className='font-bold' data-testid='label'>
            Uploading
          </ProgressLabel>
        </Progress>,
      );
      const label = screen.getByTestId('label').element();
      expect(getComputedStyle(label).fontWeight).toBe('700');
    });
  });

  describe('ProgressIndicator()', () => {
    it('merges a class of className over its own', async () => {
      const screen = await render(
        <Progress value={50} aria-label='U'>
          <ProgressTrack className='w-40'>
            <ProgressIndicator className='bg-destructive' data-testid='fill' />
          </ProgressTrack>
        </Progress>,
      );
      const fill = screen.getByTestId('fill').element();
      expect(fill.classList.contains('bg-destructive')).toBe(true);
      expect(fill.classList.contains('bg-primary')).toBe(false);
    });
  });

  describe('ProgressTrack()', () => {
    it('merges a class of className over its own', async () => {
      const screen = await render(
        <Progress value={1} aria-label='U'>
          <ProgressTrack className='h-3' data-testid='extra'>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>,
      );
      expect(screen.getByTestId('extra').element().getBoundingClientRect().height).toBe(12);
    });
  });
});
