import { Calendar } from 'lucide-react';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Marker, MarkerContent, MarkerIcon } from '../../src';

const meta = preview.meta({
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
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Yesterday')).toBeVisible();
  },
});

export const Separator = meta.story({ args: { variant: 'separator' } });

export const Border = meta.story({ args: { variant: 'border' } });

export const AsALink = meta.story({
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
});
