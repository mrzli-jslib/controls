import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '../../src';

const meta: Meta<typeof Menubar> = {
  title: 'Menus and navigation/Menubar',
  component: Menubar,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

function AppMenus() {
  return (
    <Menubar className='m-4 w-fit'>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarItem>
              New list
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              Save
              <MenubarShortcut>⌘S</MenubarShortcut>
            </MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Export</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>CSV</MenubarItem>
              <MenubarItem>JSON</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem variant='destructive'>Delete the list</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem defaultChecked>Show volume</MenubarCheckboxItem>
          <MenubarCheckboxItem>Show grid</MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup defaultValue='candles'>
            <MenubarLabel inset>Style</MenubarLabel>
            <MenubarRadioItem value='candles'>Candles</MenubarRadioItem>
            <MenubarRadioItem value='line'>Line</MenubarRadioItem>
          </MenubarRadioGroup>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger disabled>Help</MenubarTrigger>
      </MenubarMenu>
    </Menubar>
  );
}

// The menubar, with its menus closed and its last trigger disabled.
export const Closed: Story = {
  render: () => <AppMenus />,
};

// A click on a trigger opens its menu below the menubar.
export const OpensOnClick: Story = {
  render: () => <AppMenus />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('menuitem', { name: 'View' }));
    const volume = await screen.findByRole('menuitemcheckbox', { name: 'Show volume' });
    // The menu fades in, so the item is visible once the animation has
    // started to show it.
    await waitFor(async () => {
      await expect(volume).toBeVisible();
    });
  },
};
