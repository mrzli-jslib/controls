import { Copy, Search } from 'lucide-react';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '../../src';

const meta = preview.meta({
  title: 'Inputs/Input group',
  component: InputGroup,
  args: { className: 'w-64' },
});

// The group's settings only: the typed text lives in its input, not in an arg.
export const Playground = meta.story({
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label='Address' placeholder='example.com' />
      <InputGroupAddon align='inline-end'>
        <InputGroupButton size='icon-xs' aria-label='Copy'>
          <Copy />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
});

export const WithIcon = meta.story({
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupInput aria-label='Search' placeholder='Search' />
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
    </InputGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Search' });
    await userEvent.click(input);
    await expect(input).toHaveFocus();
  },
});

export const WithTextAndButton = meta.story({
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label='Address' defaultValue='example.com' />
      <InputGroupAddon align='inline-end'>
        <InputGroupButton size='icon-xs' aria-label='Copy'>
          <Copy />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
});

export const WithTextarea = meta.story({
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupTextarea aria-label='Message' placeholder='Message' />
      <InputGroupAddon align='block-end'>
        <InputGroupText>0 / 280</InputGroupText>
        <InputGroupButton variant='default' className='ml-auto'>
          Send
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
});

export const Invalid = meta.story({
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupInput aria-label='Name' aria-invalid defaultValue='???' />
    </InputGroup>
  ),
});
