import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { ScrollArea } from '../../src';

const meta = preview.meta({
  title: 'Layout/Scroll area',
  component: ScrollArea,
  args: { className: 'h-40 w-56 border border-border' },
  render: (args) => (
    <ScrollArea {...args}>
      <ul className='p-2 text-xs'>
        {Array.from({ length: 30 }, (_value, index) => (
          <li key={index} className='border-b border-border py-1'>
            Row {index + 1}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
});

export const Vertical = meta.story({
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot="scroll-area-scrollbar"]')).not.toBeNull();
  },
});

export const Horizontal = meta.story({
  render: (args) => (
    <ScrollArea {...args}>
      <div className='w-[40rem] p-2 text-xs'>
        A row that is wider than the box, so it scrolls sideways.
      </div>
    </ScrollArea>
  ),
});
