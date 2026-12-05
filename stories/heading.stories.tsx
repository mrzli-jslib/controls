import type { Meta, StoryObj } from '@storybook/react-vite';

import { Heading } from '../src';

const meta: Meta<typeof Heading> = {
  title: 'Data display/Heading',
  component: Heading,
  args: { children: 'Tag sets' },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// A short heading with the rest under the pointer, such as a list's count.
export const WithTitle: Story = {
  args: { children: '12/40', title: '12 of 40 fruits not picked yet' },
};
