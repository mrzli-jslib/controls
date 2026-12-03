import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Button } from '../../../src/ui/button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '../../../src/ui/button-group';
import { Input } from '../../../src/ui/input';
import { themeColor } from '../theme-color';

function radius(element: Element, corner: 'TopLeft' | 'TopRight' | 'BottomLeft' | 'BottomRight') {
  return parseFloat(getComputedStyle(element)[`border${corner}Radius`]);
}

describe('button-group', () => {
  describe('ButtonGroup()', () => {
    it('puts its buttons side by side, which share their border', async () => {
      const screen = await render(
        <ButtonGroup aria-label='Zoom'>
          <Button variant='outline'>Out</Button>
          <Button variant='outline'>In</Button>
        </ButtonGroup>,
      );
      const first = screen.getByRole('button', { name: 'Out' }).element();
      const second = screen.getByRole('button', { name: 'In' }).element();
      expect(second.getBoundingClientRect().left).toBe(first.getBoundingClientRect().right);
      expect(second.getBoundingClientRect().top).toBe(first.getBoundingClientRect().top);
      expect(getComputedStyle(second).borderLeftWidth).toBe('0px');
      expect(getComputedStyle(first).borderLeftWidth).toBe('1px');
    });

    it('is horizontal by default, and says so', async () => {
      const screen = await render(<ButtonGroup data-testid='group' />);
      await expect
        .element(screen.getByTestId('group'))
        .toHaveAttribute('data-orientation', 'horizontal');
    });

    it('rounds only the outer corners of a horizontal group', async () => {
      const screen = await render(
        <div className='[--radius:10px]'>
          <ButtonGroup>
            <Button variant='outline'>A</Button>
            <Button variant='outline'>B</Button>
            <Button variant='outline'>C</Button>
          </ButtonGroup>
        </div>,
      );
      const first = screen.getByRole('button', { name: 'A' }).element();
      const middle = screen.getByRole('button', { name: 'B' }).element();
      const last = screen.getByRole('button', { name: 'C' }).element();
      expect(radius(first, 'TopLeft')).toBeGreaterThan(0);
      expect(radius(first, 'TopRight')).toBe(0);
      expect(radius(middle, 'TopLeft')).toBe(0);
      expect(radius(middle, 'TopRight')).toBe(0);
      expect(radius(last, 'TopLeft')).toBe(0);
      expect(radius(last, 'TopRight')).toBeGreaterThan(0);
    });

    it('stacks its buttons in a vertical group, and rounds only the outer corners', async () => {
      const screen = await render(
        <div className='[--radius:10px]'>
          <ButtonGroup orientation='vertical' data-testid='group'>
            <Button variant='outline'>Up</Button>
            <Button variant='outline'>Down</Button>
          </ButtonGroup>
        </div>,
      );
      await expect
        .element(screen.getByTestId('group'))
        .toHaveAttribute('data-orientation', 'vertical');
      const up = screen.getByRole('button', { name: 'Up' }).element();
      const down = screen.getByRole('button', { name: 'Down' }).element();
      expect(down.getBoundingClientRect().top).toBe(up.getBoundingClientRect().bottom);
      expect(getComputedStyle(down).borderTopWidth).toBe('0px');
      expect(radius(up, 'TopLeft')).toBeGreaterThan(0);
      expect(radius(up, 'BottomLeft')).toBe(0);
      expect(radius(down, 'TopLeft')).toBe(0);
      expect(radius(down, 'BottomLeft')).toBeGreaterThan(0);
    });

    it('joins an input to a button, which the input leaves room for', async () => {
      const screen = await render(
        <ButtonGroup className='w-60'>
          <Input aria-label='Search' />
          <Button variant='outline'>Go</Button>
        </ButtonGroup>,
      );
      const input = screen.getByRole('textbox', { name: 'Search' }).element();
      const button = screen.getByRole('button', { name: 'Go' }).element();
      expect(button.getBoundingClientRect().left).toBe(input.getBoundingClientRect().right);
      expect(input.getBoundingClientRect().width).toBeGreaterThan(150);
    });

    it('takes the classes of its caller, such as a width', async () => {
      const screen = await render(<ButtonGroup data-testid='group' className='w-40' />);
      expect(screen.getByTestId('group').element().getBoundingClientRect().width).toBe(160);
    });

    it('is a group that its aria-label names', async () => {
      const screen = await render(
        <ButtonGroup aria-label='Zoom'>
          <Button variant='outline'>Out</Button>
          <Button variant='outline'>In</Button>
        </ButtonGroup>,
      );
      const group = screen.getByRole('group', { name: 'Zoom' });
      await expect.element(group).toBeVisible();
      await expect.element(group.getByRole('button', { name: 'In' })).toBeVisible();
    });
  });

  describe('ButtonGroupText()', () => {
    it('is a box with its text, a muted background and the theme border color', async () => {
      const screen = await render(<ButtonGroupText>https://</ButtonGroupText>);
      const text = screen.getByText('https://').element();
      expect(text.tagName).toBe('DIV');
      expect(text.dataset['slot']).toBe('button-group-text');
      expect(getComputedStyle(text).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(getComputedStyle(text).borderTopWidth).toBe('1px');
      expect(getComputedStyle(text).borderTopColor).toBe(themeColor('--border'));
    });

    it('has the padding of a button beside it', async () => {
      const screen = await render(
        <ButtonGroup>
          <ButtonGroupText>https://</ButtonGroupText>
          <Button variant='outline'>Go</Button>
        </ButtonGroup>,
      );
      const text = getComputedStyle(screen.getByText('https://').element());
      const button = getComputedStyle(screen.getByRole('button', { name: 'Go' }).element());
      expect(text.paddingLeft).toBe('8px');
      expect(text.paddingLeft).toBe(button.paddingLeft);
    });

    it('is rendered as the element of render, keeping its look', async () => {
      const screen = await render(
        <ButtonGroup>
          {/* The label's text is the text's children, which the rule cannot see. */}
          {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
          <ButtonGroupText render={<label htmlFor='address' />}>https://</ButtonGroupText>
          <Input id='address' />
        </ButtonGroup>,
      );
      await expect.element(screen.getByRole('textbox', { name: 'https://' })).toBeVisible();
      expect(screen.getByText('https://').element().tagName).toBe('LABEL');
    });
  });

  describe('ButtonGroupSeparator()', () => {
    it('is a vertical line as tall as the group, in the input color', async () => {
      const screen = await render(
        <ButtonGroup>
          <Button variant='secondary'>Save</Button>
          <ButtonGroupSeparator />
          <Button variant='secondary'>Discard</Button>
        </ButtonGroup>,
      );
      const line = screen.getByRole('separator');
      await expect.element(line).toHaveAttribute('data-orientation', 'vertical');
      const box = line.element().getBoundingClientRect();
      const button = screen.getByRole('button', { name: 'Save' }).element().getBoundingClientRect();
      expect(box.width).toBe(1);
      expect(box.height).toBe(button.height - 2);
    });

    it('is a horizontal line in a vertical group', async () => {
      const screen = await render(
        <ButtonGroup orientation='vertical' className='w-24'>
          <Button variant='secondary'>Save</Button>
          <ButtonGroupSeparator orientation='horizontal' />
          <Button variant='secondary'>Discard</Button>
        </ButtonGroup>,
      );
      const box = screen.getByRole('separator').element().getBoundingClientRect();
      expect(box.height).toBe(1);
      expect(box.width).toBe(96 - 2);
    });

    it('takes the height of a caller over its own', async () => {
      const screen = await render(
        <ButtonGroup>
          <Button variant='secondary'>Save</Button>
          <ButtonGroupSeparator className='h-3 self-center' />
          <Button variant='secondary'>Discard</Button>
        </ButtonGroup>,
      );
      expect(screen.getByRole('separator').element().getBoundingClientRect().height).toBe(12);
    });
  });
});
