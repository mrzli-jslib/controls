import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../../src';

const meta: Meta<typeof ResizablePanelGroup> = {
  title: 'Layout/Resizable',
  component: ResizablePanelGroup,
  render: (args) => (
    <div className='h-48 w-96 border border-border text-xs'>
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize='35%' minSize='20%' className='p-2'>
          Folders
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className='p-2'>Files</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator')).toBeVisible();
  },
};

export const Vertical: Story = { args: { orientation: 'vertical' } };

export const Nested: Story = {
  render: () => (
    <div className='h-64 w-96 border border-border text-xs'>
      <ResizablePanelGroup>
        <ResizablePanel defaultSize='30%' className='p-2'>
          Sidebar
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>
          <ResizablePanelGroup orientation='vertical'>
            <ResizablePanel className='p-2'>Editor</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize='30%' className='p-2'>
              Terminal
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
};
