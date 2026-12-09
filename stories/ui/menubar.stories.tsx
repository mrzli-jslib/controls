import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import {
  cn,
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

function AppMenus({ className, ...props }: ComponentProps<typeof Menubar>) {
  return (
    <Menubar className={cn('m-4 w-fit', className)} {...props}>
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
          <MenubarCheckboxItem defaultChecked>Show labels</MenubarCheckboxItem>
          <MenubarCheckboxItem>Show grid</MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarRadioGroup defaultValue='bars'>
            <MenubarLabel inset>Style</MenubarLabel>
            <MenubarRadioItem value='bars'>Bars</MenubarRadioItem>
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

// The menubar as on a page, with its last trigger disabled. Each menu keeps
// its own open state, so the Controls panel has only its settings.
export const Playground: Story = {
  render: (args) => <AppMenus {...args} />,
};

// A click on a trigger opens its menu below the menubar.
export const OpensOnClick: Story = {
  render: () => <AppMenus />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('menuitem', { name: 'View' }));
    const labels = await screen.findByRole('menuitemcheckbox', { name: 'Show labels' });
    // The menu fades in, so the item is visible once the animation has
    // started to show it.
    await waitFor(async () => {
      await expect(labels).toBeVisible();
    });
  },
};
