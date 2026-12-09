import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Search } from 'lucide-react';
import { expect } from 'storybook/test';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '../../src';

const meta: Meta<typeof InputGroup> = {
  title: 'Inputs/Input group',
  component: InputGroup,
  args: { className: 'w-64' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// The group's settings only: the typed text lives in its input, not in an arg.
export const Playground: Story = {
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
};

export const WithIcon: Story = {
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
};

export const WithTextAndButton: Story = {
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
};

export const WithTextarea: Story = {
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
};

export const Invalid: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupInput aria-label='Name' aria-invalid defaultValue='???' />
    </InputGroup>
  ),
};
