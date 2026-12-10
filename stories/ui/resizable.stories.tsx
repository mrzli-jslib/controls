import preview from '../../.storybook/preview';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../../src';

const meta = preview.meta({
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
});

export const Playground = meta.story({
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
});

export const Vertical = meta.story({ args: { orientation: 'vertical' } });

export const Nested = meta.story({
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
});
