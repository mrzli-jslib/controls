import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Trash2 } from 'lucide-react';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '../../src';

const meta: Meta<typeof ContextMenu> = {
  title: 'Menus and navigation/Context menu',
  component: ContextMenu,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

function ChartArea() {
  return (
    <ContextMenuTrigger className='flex h-32 w-64 items-center justify-center border border-dashed border-border text-xs text-muted-foreground'>
      Right-click the chart
    </ContextMenuTrigger>
  );
}

function ChartActions() {
  return (
    <ContextMenuContent className='w-48'>
      <ContextMenuItem>
        <Copy />
        Copy image
        <ContextMenuShortcut>⌘C</ContextMenuShortcut>
      </ContextMenuItem>
      <ContextMenuSub>
        <ContextMenuSubTrigger inset>Range</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem>One month</ContextMenuItem>
          <ContextMenuItem>One year</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
      <ContextMenuSeparator />
      <ContextMenuGroup>
        <ContextMenuLabel inset>Show</ContextMenuLabel>
        <ContextMenuCheckboxItem defaultChecked inset>
          Labels
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem inset>Grid</ContextMenuCheckboxItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuRadioGroup defaultValue='bars'>
        <ContextMenuLabel inset>Style</ContextMenuLabel>
        <ContextMenuRadioItem value='bars' inset>
          Bars
        </ContextMenuRadioItem>
        <ContextMenuRadioItem value='line' inset>
          Line
        </ContextMenuRadioItem>
      </ContextMenuRadioGroup>
      <ContextMenuSeparator />
      <ContextMenuItem variant='destructive'>
        <Trash2 />
        Remove
      </ContextMenuItem>
    </ContextMenuContent>
  );
}

// The menu as on a page. Its open state is an arg, which every change of the
// menu writes back.
export const Playground: Story = {
  args: { open: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <div className='m-4'>
        <ContextMenu
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        >
          <ChartArea />
          <ChartActions />
        </ContextMenu>
      </div>
    );
  },
};

// A right click on the area opens the menu at the pointer: items with icons
// and a shortcut, a submenu, settings ticked as checkboxes, a choice of one,
// and a destructive item.
export const OpensOnRightClick: Story = {
  render: () => (
    <div className='m-4'>
      <ContextMenu>
        <ChartArea />
        <ChartActions />
      </ContextMenu>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({
      keys: '[MouseRight]',
      target: canvas.getByText('Right-click the chart'),
    });
    const copy = await screen.findByRole('menuitem', { name: /Copy image/ });
    // The menu fades in, so the item is visible once the animation has
    // started to show it.
    await waitFor(async () => {
      await expect(copy).toBeVisible();
    });
  },
};
