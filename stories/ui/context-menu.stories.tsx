import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Trash2 } from 'lucide-react';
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
          Volume
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem inset>Grid</ContextMenuCheckboxItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuRadioGroup defaultValue='candles'>
        <ContextMenuLabel inset>Style</ContextMenuLabel>
        <ContextMenuRadioItem value='candles' inset>
          Candles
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

// The area, with the menu closed.
export const Closed: Story = {
  render: () => (
    <div className='m-4'>
      <ContextMenu>
        <ChartArea />
        <ChartActions />
      </ContextMenu>
    </div>
  ),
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
