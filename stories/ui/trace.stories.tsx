import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search } from 'lucide-react';
import { expect } from 'storybook/test';

import {
  TRACE_STATUSES,
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '../../src';

const meta: Meta<typeof Trace> = {
  title: 'Chat/Trace',
  component: Trace,
  render: (args) => (
    <Trace {...args}>
      <TraceLine>
        <TraceIcon>
          <Search />
        </TraceIcon>
        <TraceTitle>Looked up the plums</TraceTitle>
        <TraceDescription>1.2 s</TraceDescription>
      </TraceLine>
    </Trace>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Looked up the plums')).toBeVisible();
  },
};

export const Statuses: Story = {
  render: () => (
    <Trace>
      {TRACE_STATUSES.map((status) => (
        <TraceLine key={status} status={status}>
          <TraceTitle>{status}</TraceTitle>
        </TraceLine>
      ))}
    </Trace>
  ),
};

export const OpensWhenPressed: Story = {
  render: () => (
    <Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceTitle>Looked up the plums</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Found three kinds.</TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Looked up the plums' }));
    await expect(await canvas.findByText('Found three kinds.')).toBeVisible();
  },
};

export const AsALink: Story = {
  render: () => (
    <Trace>
      {/* The link's text is in its line, which the rule cannot see. */}
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
      <a href='#plums'>
        <TraceLine>
          <TraceTitle>Looked up the plums</TraceTitle>
        </TraceLine>
      </a>
    </Trace>
  ),
};
