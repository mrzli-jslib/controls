import { type ReactNode, useState } from 'react';
import { expect } from 'storybook/test';

import preview from '../.storybook/preview';
import { Button, VirtualList, type VirtualListProps } from '../src';

function row(index: number): ReactNode {
  return (
    <div className='truncate border-b border-border px-2 py-1 text-xs'>{`Situation ${index + 1}`}</div>
  );
}

const meta = preview.meta({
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
});

// A list of 100,000 rows to start with: only those on screen are drawn.
export const Playground = meta.story({ argTypes: { renderRow: { control: false } } });

// A row selected far down: the list opens with it in view.
export const Selected = meta.story({ args: { selected: 4000 } });

// The selected row in a look of its own.
export const OwnRowLook = meta.story({
  args: { selected: 2, rowClassName: 'data-[state=selected]:bg-primary/15' },
});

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

export const Stepping = meta.story({
  render: (args) => <SteppedList {...args} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Down' }));
    await expect(await canvas.findByText(`Situation ${STEP + 1}`)).toBeVisible();
  },
});

// A wide, table-like list in a narrow box: the header stays at the top while
// the rows scroll up and down, and it moves sideways with them, so the list
// scrolls both ways and its vertical scrollbar stays at the box's right edge.
export const WideWithHeader = meta.story({
  args: {
    count: 5000,
    contentClassName: 'w-[50rem]',
    header: (
      <div className='border-b border-border bg-muted px-2 py-1 text-xs font-medium'>
        Situation (a wide header that scrolls sideways with the rows)
      </div>
    ),
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Situation 1')).toBeVisible();
    await expect(canvas.getByText(/^Situation \(a wide header/)).toBeVisible();
  },
});
