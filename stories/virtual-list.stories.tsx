import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';
import { expect } from 'storybook/test';

import { Button, VirtualList, type VirtualListProps } from '../src';

function row(index: number): ReactNode {
  return (
    <div className='truncate border-b border-border px-2 py-1 text-xs'>{`Situation ${index + 1}`}</div>
  );
}

const meta: Meta<typeof VirtualList> = {
  title: 'Data display/Virtual list',
  component: VirtualList,
  decorators: [
    (Story) => (
      <div className='flex h-[240px] w-[220px] flex-col border border-border'>
        <Story />
      </div>
    ),
  ],
  args: {
    className: 'min-h-0 flex-1',
    count: 100_000,
    rowHeight: 24,
    selected: undefined,
    renderRow: row,
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A list of 100,000 rows: only those on screen are drawn.
export const Huge: Story = {};

// A row selected far down: the list opens with it in view.
export const Selected: Story = { args: { selected: 4000 } };

// A list that fits its box.
export const Short: Story = { args: { count: 4 } };

// The selected row in a look of its own.
export const OwnRowLook: Story = {
  args: { selected: 2, rowClassName: 'data-[state=selected]:bg-primary/15' },
};

// Steps of 50 rows, so that each one scrolls.
const STEP = 50;

// Buttons move the selection, and the list follows it, as it would follow a
// page's keys.
function SteppedList(args: VirtualListProps) {
  const [selected, setSelected] = useState(0);
  return (
    <>
      <div className='flex gap-1 p-1'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => {
            setSelected((now) => Math.max(0, now - STEP));
          }}
        >
          Up
        </Button>
        <Button
          variant='outline'
          size='sm'
          onClick={() => {
            setSelected((now) => Math.min(args.count - 1, now + STEP));
          }}
        >
          Down
        </Button>
      </div>
      <VirtualList {...args} selected={selected} />
    </>
  );
}

export const Stepping: Story = {
  render: (args) => <SteppedList {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Down' }));
    await expect(await canvas.findByText(`Situation ${STEP + 1}`)).toBeVisible();
  },
};
