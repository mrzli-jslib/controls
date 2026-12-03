import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { Button } from '../../../src/ui/button';

describe('button', () => {
  describe('Button()', () => {
    it('is a plain button, which does not submit its form', async () => {
      const onSubmit = vi.fn<() => void>();
      const screen = await render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Button>Save</Button>
        </form>,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      await expect.element(button).toHaveAttribute('type', 'button');
      await button.click();
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('submits its form with type submit', async () => {
      const onSubmit = vi.fn<() => void>();
      const screen = await render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Button type='submit'>Save</Button>
        </form>,
      );
      await screen.getByRole('button', { name: 'Save' }).click();
      expect(onSubmit).toHaveBeenCalledOnce();
    });

    it('calls onClick on a click', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(<Button onClick={onClick}>Save</Button>);
      await screen.getByRole('button', { name: 'Save' }).click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('is disabled with disabled', async () => {
      const screen = await render(<Button disabled>Save</Button>);
      await expect.element(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });

    it('is as tall as its size says, and a caller class wins over its own', async () => {
      const screen = await render(
        <>
          <Button>Default</Button>
          <Button size='sm'>Small</Button>
          <Button className='h-9'>Tall</Button>
        </>,
      );
      await expect
        .element(screen.getByRole('button', { name: 'Default' }))
        .toHaveStyle({ height: '28px' });
      await expect
        .element(screen.getByRole('button', { name: 'Small' }))
        .toHaveStyle({ height: '24px' });
      await expect
        .element(screen.getByRole('button', { name: 'Tall' }))
        .toHaveStyle({ height: '36px' });
    });

    it('has square corners in the theme', async () => {
      const screen = await render(<Button>Save</Button>);
      await expect
        .element(screen.getByRole('button', { name: 'Save' }))
        .toHaveStyle({ borderRadius: '0px' });
    });

    it('renders as another element that takes the button role', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <Button render={<div />} nativeButton={false} onClick={onClick}>
          Save
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      await expect.element(button).toHaveProperty('tagName', 'DIV');
      await button.click();
      expect(onClick).toHaveBeenCalledOnce();
    });
  });
});
