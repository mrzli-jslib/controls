import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '../../src';

const meta: Meta<typeof DropdownMenu> = {
  title: 'Menus and navigation/Dropdown menu',
  component: DropdownMenu,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

function ListActions() {
  return (
    <DropdownMenuContent className='w-48'>
      <DropdownMenuGroup>
        <DropdownMenuLabel>List</DropdownMenuLabel>
        <DropdownMenuItem>
          <Pencil />
          Rename
          <DropdownMenuShortcut>F2</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy />
          Duplicate
          <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled inset>
          Export
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger inset>Move to</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Favorites</DropdownMenuItem>
          <DropdownMenuItem>Collection</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant='destructive'>
        <Trash2 />
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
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
        <DropdownMenu
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        >
          <DropdownMenuTrigger render={<Button variant='outline' />}>Actions</DropdownMenuTrigger>
          <ListActions />
        </DropdownMenu>
      </div>
    );
  },
};

// A click on the trigger opens the menu below it: items with icons and
// shortcuts, a disabled one, a submenu and a destructive item.
export const OpensOnClick: Story = {
  render: () => (
    <div className='m-4'>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant='outline' />}>Actions</DropdownMenuTrigger>
        <ListActions />
      </DropdownMenu>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    const rename = await screen.findByRole('menuitem', { name: /Rename/ });
    // The menu fades in, so the item is visible once the animation has
    // started to show it.
    await waitFor(async () => {
      await expect(rename).toBeVisible();
    });
  },
};

// The pointer on an item that opens a submenu opens it at the item's right.
export const OpensASubmenu: Story = {
  render: () => (
    <div className='m-4'>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant='outline' />}>Actions</DropdownMenuTrigger>
        <ListActions />
      </DropdownMenu>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    await userEvent.hover(await screen.findByRole('menuitem', { name: 'Move to' }));
    const favorites = await screen.findByRole('menuitem', { name: 'Favorites' });
    await waitFor(async () => {
      await expect(favorites).toBeVisible();
    });
  },
};

// Open from the start: settings that are ticked, as checkboxes, and a choice
// of one, as radio buttons, each with a check mark while on.
export const OpenWithChecksAndRadios: Story = {
  render: () => (
    <div className='m-4'>
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger render={<Button variant='outline' />}>View</DropdownMenuTrigger>
        <DropdownMenuContent className='w-44'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Columns</DropdownMenuLabel>
            <DropdownMenuCheckboxItem defaultChecked>Name</DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem>Labels</DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup defaultValue='name'>
            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
            <DropdownMenuRadioItem value='name'>Name</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value='size'>Size</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};
