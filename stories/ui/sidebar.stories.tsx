import type { Meta, StoryObj } from '@storybook/react-vite';
import { Ellipsis, FileText, House, ImageIcon, Plus, Settings } from 'lucide-react';
import { expect, screen, waitFor } from 'storybook/test';

import {
  SIDEBAR_COLLAPSIBLES,
  SIDEBAR_SIDES,
  SIDEBAR_VARIANTS,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  type SidebarProps,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  TooltipProvider,
} from '../../src';

// A page with a sidebar of files beside its main content.
function FilesPage(props: SidebarProps) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar {...props}>
          <SidebarHeader>
            <SidebarInput placeholder='Search' />
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Files</SidebarGroupLabel>
              <SidebarGroupAction aria-label='Add a folder'>
                <Plus />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip='Home'>
                      <House />
                      <span>Home</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip='Documents'>
                      <FileText />
                      <span>Documents</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>12</SidebarMenuBadge>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href='#drafts'>
                          <span>Drafts</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href='#shared'>
                          <span>Shared</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip='Photos'>
                      <ImageIcon />
                      <span>Photos</span>
                    </SidebarMenuButton>
                    <SidebarMenuAction aria-label='More' showOnHover>
                      <Ellipsis />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip='Settings'>
                  <Settings />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header className='flex h-10 items-center gap-2 border-b border-border px-2'>
            <SidebarTrigger />
            <span className='text-sm font-medium'>Home</span>
          </header>
          <div className='p-3 text-xs'>The page beside the sidebar.</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

const meta: Meta<typeof Sidebar> = {
  title: 'Menus and navigation/Sidebar',
  component: Sidebar,
  // The sidebar is fixed to the screen, so each story is a page of its own,
  // also on the docs page.
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, iframeHeight: 400 } } },
  render: (args) => <FilesPage {...args} />,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The sidebar as on a page, with its settings as args.
export const Playground: Story = {
  args: { side: 'left', variant: 'sidebar', collapsible: 'offcanvas' },
  argTypes: {
    side: { control: 'inline-radio', options: SIDEBAR_SIDES },
    variant: { control: 'inline-radio', options: SIDEBAR_VARIANTS },
    collapsible: { control: 'inline-radio', options: SIDEBAR_COLLAPSIBLES },
  },
};

// Open beside the page, on a wide screen, with the current page marked and its
// sub-pages shown.
export const ShowsTheCurrentPageAndItsSubPages: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Home' })).toHaveAttribute('data-active');
    await expect(canvas.getByRole('link', { name: 'Drafts' })).toBeVisible();
  },
};

// Narrowed to its icons by its trigger, with collapsible='icon'; a tooltip
// names each icon.
export const CollapsedToIconsByItsTrigger: Story = {
  args: { collapsible: 'icon' },
  play: async ({ canvas, userEvent }) => {
    // The rail has the same name as the trigger.
    const trigger = canvas
      .getAllByRole('button', { name: 'Toggle Sidebar' })
      .find((button) => button.dataset['slot'] === 'sidebar-trigger');
    if (trigger === undefined) {
      throw new Error('The page has no sidebar trigger');
    }
    await userEvent.click(trigger);
    const home = canvas.getByRole('button', { name: 'Home' });
    await waitFor(async () => {
      await expect(home.getBoundingClientRect().width).toBe(28);
    });
    await expect(canvas.queryByRole('link', { name: 'Drafts' })).toBeNull();
  },
};

// The looks that differ from the default, each in a frame of its own, because
// a sidebar is fixed to the screen. Floating stands inside the edge of the
// page, with a ring and a shadow. Inset is on the sidebar's color, beside the
// page that floats on it. The frame stands in for the screen, so the sidebar
// and the page are as tall as the frame, not the viewport.
export const Variants: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 820 } } },
  render: () => (
    <div className='flex flex-col gap-4'>
      {(['floating', 'inset'] as const).map((variant) => (
        <div
          key={variant}
          className='relative h-96 transform-gpu overflow-hidden [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full'
        >
          <FilesPage variant={variant} />
        </div>
      ))}
    </div>
  ),
};

// A sheet on a phone, opened by its trigger.
export const OpenedAsASheetOnAPhone: Story = {
  globals: { viewport: { value: 'mobile2', isRotated: false } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle Sidebar' }));
    const sheet = await screen.findByRole('dialog', { name: 'Sidebar' });
    await waitFor(async () => {
      await expect(sheet).toBeVisible();
    });
    await expect(screen.getByRole('button', { name: 'Documents' })).toBeVisible();
  },
};

// A menu whose items are loading.
export const Loading: Story = {
  render: (args) => (
    <SidebarProvider>
      <Sidebar {...args}>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Files</SidebarGroupLabel>
            <SidebarMenu>
              {['70%', '50%', '80%'].map((textWidth) => (
                <SidebarMenuItem key={textWidth}>
                  <SidebarMenuSkeleton showIcon textWidth={textWidth} />
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset />
    </SidebarProvider>
  ),
};
