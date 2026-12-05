import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar } from 'lucide-react';
import { expect } from 'storybook/test';

import { Marker, MarkerContent, MarkerIcon } from '../../src';

const meta: Meta<typeof Marker> = {
  title: 'Chat/Marker',
  component: Marker,
  render: (args) => (
    <Marker {...args}>
      <MarkerIcon>
        <Calendar />
      </MarkerIcon>
      <MarkerContent>Yesterday</MarkerContent>
    </Marker>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Yesterday')).toBeVisible();
  },
};

export const Separator: Story = { args: { variant: 'separator' } };

export const Border: Story = { args: { variant: 'border' } };

export const AsALink: Story = {
  render: () => (
    // The link's text is the marker's children, which the rule cannot see.
    // oxlint-disable-next-line jsx-a11y/control-has-associated-label
    <Marker render={<a href='#earlier' />}>
      <MarkerContent>Show earlier messages</MarkerContent>
    </Marker>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Show earlier messages' })).toBeVisible();
  },
};
