import { Ellipsis, FileText, ImageIcon, Plus } from 'lucide-react';
import type { ComponentProps, CSSProperties } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { page, userEvent } from 'vitest/browser';

import { Collapsible, CollapsibleTrigger } from '../../../src/ui/collapsible';
import {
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
  type SidebarProviderProps,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from '../../../src/ui/sidebar';
import type { SidebarMenuButtonSize } from '../../../src/ui/sidebar-variants';
import { TooltipProvider } from '../../../src/ui/tooltip';
import { themeColor } from '../theme-color';

// The sidebar is a sheet below 768 px, and Vitest's browser page is 414 px
// wide, so the tests of a wide screen widen it first, and this puts it back.
beforeEach(async () => {
  await page.viewport(1024, 768);
});

afterEach(async () => {
  await page.viewport(414, 896);
});

interface PageProps {
  readonly provider?: Omit<SidebarProviderProps, 'children'>;
  readonly sidebar?: Omit<SidebarProps, 'children'>;
}

// A page with a sidebar of every part, beside an inset with the trigger.
function SidebarPage({ provider, sidebar }: PageProps) {
  return (
    <TooltipProvider>
      <SidebarProvider data-testid='wrapper' {...provider}>
        <Sidebar data-testid='sidebar' {...sidebar}>
          <SidebarHeader data-testid='header'>
            <SidebarInput placeholder='Search' />
          </SidebarHeader>
          <SidebarSeparator data-testid='separator' />
          <SidebarContent data-testid='content'>
            <SidebarGroup data-testid='group'>
              <SidebarGroupLabel data-testid='label'>Files</SidebarGroupLabel>
              <SidebarGroupAction aria-label='Add a folder'>
                <Plus />
              </SidebarGroupAction>
              <SidebarGroupContent data-testid='group-content'>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip='Documents'>
                      <FileText />
                      <span>Documents</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge data-testid='badge'>24</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip='Photos'>
                      <ImageIcon />
                      <span>Photos</span>
                    </SidebarMenuButton>
                    <SidebarMenuAction aria-label='More'>
                      <Ellipsis />
                    </SidebarMenuAction>
                    <SidebarMenuSub data-testid='sub'>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href='#drafts' isActive>
                          <span>Drafts</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter data-testid='footer'>Ana</SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset data-testid='inset'>
          <SidebarTrigger />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

// A menu of the given parts, in a provider and an open sidebar.
function InSidebar({ children }: { readonly children: ComponentProps<'ul'>['children'] }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>{children}</SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}

// A heading and a link for a part's render prop, which get their content from
// the part's children.
function Heading({ children, ...props }: ComponentProps<'h2'>) {
  return <h2 {...props}>{children}</h2>;
}

function Link({ children, ...props }: ComponentProps<'a'>) {
  return <a {...props}>{children}</a>;
}

// The sidebar's outer element, which holds its state in data attributes.
function sidebarRoot(): HTMLElement {
  const root = document.querySelector<HTMLElement>('[data-slot="sidebar"]');
  if (root === null) {
    throw new Error('The page has no sidebar');
  }
  return root;
}

function centerY(element: Element): number {
  const rect = element.getBoundingClientRect();
  return rect.top + rect.height / 2;
}

describe('sidebar', () => {
  describe('SidebarProvider()', () => {
    it('is a row at least as tall as the screen, with the sidebar beside the inset', async () => {
      const screen = await render(<SidebarPage />);
      const wrapper = screen.getByTestId('wrapper').element();
      expect(getComputedStyle(wrapper).display).toBe('flex');
      expect(wrapper.getBoundingClientRect().height).toBeGreaterThanOrEqual(window.innerHeight);
      expect(screen.getByTestId('inset').element().getBoundingClientRect().left).toBe(256);
    });

    it('is open by default, until its trigger collapses it off the page', async () => {
      const screen = await render(<SidebarPage />);
      expect(sidebarRoot().dataset['state']).toBe('expanded');
      await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }).first());
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
      expect(sidebarRoot().dataset['collapsible']).toBe('offcanvas');
      const container = screen.getByTestId('sidebar').element();
      await expect.poll(() => container.getBoundingClientRect().left).toBe(-256);
      await expect
        .poll(() => screen.getByTestId('inset').element().getBoundingClientRect().left)
        .toBe(0);
    });

    it('starts collapsed when defaultOpen is false', async () => {
      await render(<SidebarPage provider={{ defaultOpen: false }} />);
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
    });

    it('tells onOpenChange, and follows open while the caller keeps it', async () => {
      const onOpenChange = vi.fn<(open: boolean) => void>();
      const screen = await render(<SidebarPage provider={{ open: true, onOpenChange }} />);
      await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }).first());
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(sidebarRoot().dataset['state']).toBe('expanded');
    });

    it('follows a change of open from the caller', async () => {
      const screen = await render(<SidebarPage provider={{ open: true }} />);
      await screen.rerender(<SidebarPage provider={{ open: false }} />);
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
    });

    it('tells onOpenChange without open, and keeps its own state', async () => {
      const onOpenChange = vi.fn<(open: boolean) => void>();
      const screen = await render(<SidebarPage provider={{ onOpenChange }} />);
      await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }).first());
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
    });

    it('toggles on Ctrl+B and Cmd+B, and not on B alone', async () => {
      await render(<SidebarPage />);
      await userEvent.keyboard('b');
      expect(sidebarRoot().dataset['state']).toBe('expanded');
      await userEvent.keyboard('{Control>}b{/Control}');
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
      await userEvent.keyboard('{Meta>}b{/Meta}');
      expect(sidebarRoot().dataset['state']).toBe('expanded');
    });

    it('takes the widths of the variables in its style', async () => {
      const style: CSSProperties & Readonly<Record<'--sidebar-width', string>> = {
        '--sidebar-width': '20rem',
      };
      const screen = await render(<SidebarPage provider={{ style }} />);
      expect(screen.getByTestId('sidebar').element().getBoundingClientRect().width).toBe(320);
      expect(screen.getByTestId('inset').element().getBoundingClientRect().left).toBe(320);
    });
  });

  describe('Sidebar()', () => {
    describe('on a wide screen', () => {
      it('stands at the left, 256 px wide and as tall as the screen, on the sidebar color', async () => {
        const screen = await render(<SidebarPage />);
        const container = screen.getByTestId('sidebar').element();
        const rect = container.getBoundingClientRect();
        expect([rect.left, rect.top, rect.width, rect.height]).toEqual([
          0,
          0,
          256,
          window.innerHeight,
        ]);
        const style = getComputedStyle(container);
        expect(style.borderRightWidth).toBe('1px');
        expect(style.borderRightColor).toBe(themeColor('--sidebar-border'));
        expect(style.borderLeftWidth).toBe('0px');
        const inner = container.querySelector('[data-slot="sidebar-inner"]');
        expect(inner === null ? '' : getComputedStyle(inner).backgroundColor).toBe(
          themeColor('--sidebar'),
        );
        expect(getComputedStyle(container).color).toBe(themeColor('--sidebar-foreground'));
      });

      it('sets the data attributes of its side, look and state, for an app', async () => {
        await render(<SidebarPage sidebar={{ side: 'right', variant: 'floating' }} />);
        const root = sidebarRoot();
        expect(root.dataset['side']).toBe('right');
        expect(root.dataset['variant']).toBe('floating');
        expect(root.dataset['state']).toBe('expanded');
        expect(root.dataset['collapsible']).toBe('');
      });

      it('stands at the right with a border on its left, when its side is right', async () => {
        const screen = await render(<SidebarPage sidebar={{ side: 'right' }} />);
        const container = screen.getByTestId('sidebar').element();
        expect(container.getBoundingClientRect().right).toBe(window.innerWidth);
        expect(getComputedStyle(container).borderLeftWidth).toBe('1px');
        expect(getComputedStyle(container).borderRightWidth).toBe('0px');
      });

      it('slides off the page at the right while collapsed, when its side is right', async () => {
        const screen = await render(
          <SidebarPage provider={{ defaultOpen: false }} sidebar={{ side: 'right' }} />,
        );
        const container = screen.getByTestId('sidebar').element();
        expect(container.getBoundingClientRect().left).toBe(window.innerWidth);
      });

      it('narrows to its icons while collapsed, with collapsible icon', async () => {
        const screen = await render(
          <SidebarPage provider={{ defaultOpen: false }} sidebar={{ collapsible: 'icon' }} />,
        );
        expect(sidebarRoot().dataset['collapsible']).toBe('icon');
        expect(screen.getByTestId('sidebar').element().getBoundingClientRect().width).toBe(44);
        expect(screen.getByTestId('inset').element().getBoundingClientRect().left).toBe(44);
        const button = screen.getByRole('button', { name: 'Documents' }).element();
        const rect = button.getBoundingClientRect();
        expect([rect.width, rect.height]).toEqual([28, 28]);
        expect(getComputedStyle(screen.getByTestId('label').element()).opacity).toBe('0');
        expect(getComputedStyle(screen.getByTestId('content').element()).overflowY).toBe('hidden');
        await expect.element(screen.getByTestId('sub')).not.toBeVisible();
        await expect.element(screen.getByTestId('badge')).not.toBeVisible();
        for (const part of ['menu-action', 'group-action']) {
          const element = document.querySelector(`[data-sidebar="${part}"]`);
          expect(element === null ? '' : getComputedStyle(element).display).toBe('none');
        }
      });

      it("shows a menu button's tooltip while it shows only its icons", async () => {
        const screen = await render(
          <SidebarPage provider={{ defaultOpen: false }} sidebar={{ collapsible: 'icon' }} />,
        );
        const button = screen.getByRole('button', { name: 'Documents' });
        await expect.element(button).not.toHaveAttribute('data-trigger-disabled');
        await button.hover();
        await expect.element(screen.getByText('Documents', { exact: true }).last()).toBeVisible();
      });

      it("turns a menu button's tooltip off while it is open", async () => {
        const screen = await render(<SidebarPage sidebar={{ collapsible: 'icon' }} />);
        await expect
          .element(screen.getByRole('button', { name: 'Documents' }))
          .toHaveAttribute('data-trigger-disabled');
      });

      it('floats inside the edge with a padding of 8 px and a ring, when its look is floating', async () => {
        const screen = await render(<SidebarPage sidebar={{ variant: 'floating' }} />);
        const container = screen.getByTestId('sidebar').element();
        expect(getComputedStyle(container).padding).toBe('8px');
        expect(getComputedStyle(container).borderRightWidth).toBe('0px');
        const inner = container.querySelector('[data-slot="sidebar-inner"]');
        expect(inner === null ? 'none' : getComputedStyle(inner).boxShadow).not.toBe('none');
      });

      it('keeps room for its padding while narrowed to its icons, when its look is floating', async () => {
        const screen = await render(
          <SidebarPage
            provider={{ defaultOpen: false }}
            sidebar={{ variant: 'floating', collapsible: 'icon' }}
          />,
        );
        expect(screen.getByTestId('sidebar').element().getBoundingClientRect().width).toBe(62);
        expect(screen.getByTestId('inset').element().getBoundingClientRect().left).toBe(60);
      });

      it('puts the inset on the sidebar color, 8 px from the edges, when its look is inset', async () => {
        const screen = await render(<SidebarPage sidebar={{ variant: 'inset' }} />);
        expect(getComputedStyle(screen.getByTestId('wrapper').element()).backgroundColor).toBe(
          themeColor('--sidebar'),
        );
        const inset = getComputedStyle(screen.getByTestId('inset').element());
        expect([inset.marginTop, inset.marginRight, inset.marginBottom, inset.marginLeft]).toEqual([
          '8px',
          '8px',
          '8px',
          '0px',
        ]);
      });

      it("lets a caller's width win over its own", async () => {
        const screen = await render(<SidebarPage sidebar={{ className: 'w-80' }} />);
        expect(screen.getByTestId('sidebar').element().getBoundingClientRect().width).toBe(320);
      });

      it('is a plain column that stays, with collapsible none', async () => {
        const screen = await render(
          <SidebarPage provider={{ defaultOpen: false }} sidebar={{ collapsible: 'none' }} />,
        );
        const sidebar = screen.getByTestId('sidebar').element();
        expect(sidebar.dataset['slot']).toBe('sidebar');
        expect(sidebar.dataset['state']).toBeUndefined();
        expect(sidebar.getBoundingClientRect().width).toBe(256);
        expect(getComputedStyle(sidebar).flexDirection).toBe('column');
        await expect.element(screen.getByTestId('label')).toBeVisible();
      });
    });

    describe('on a narrow screen', () => {
      beforeEach(async () => {
        await page.viewport(414, 896);
      });

      it('is a sheet named Sidebar, 288 px wide, which its trigger opens', async () => {
        const screen = await render(<SidebarPage />);
        await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
        const sheet = screen.getByRole('dialog', { name: 'Sidebar' });
        await expect.element(sheet).toBeVisible();
        await expect.element(sheet).toHaveAttribute('data-mobile', 'true');
        await expect.poll(() => sheet.element().getBoundingClientRect().left).toBe(0);
        expect(sheet.element().getBoundingClientRect().width).toBe(288);
        expect(getComputedStyle(sheet.element()).backgroundColor).toBe(themeColor('--sidebar'));
        await expect.element(screen.getByRole('button', { name: 'Documents' })).toBeVisible();
        await expect.element(screen.getByRole('button', { name: 'Close' })).not.toBeInTheDocument();
      });

      it('closes its sheet on Escape', async () => {
        const screen = await render(<SidebarPage />);
        await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
        await expect.element(screen.getByRole('dialog', { name: 'Sidebar' })).toBeVisible();
        await userEvent.keyboard('{Escape}');
        await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
      });

      it('opens its sheet on Ctrl+B', async () => {
        const screen = await render(<SidebarPage />);
        await userEvent.keyboard('{Control>}b{/Control}');
        await expect.element(screen.getByRole('dialog', { name: 'Sidebar' })).toBeVisible();
      });

      it("keeps a menu button's tooltip off in its sheet, with collapsible icon", async () => {
        const screen = await render(
          <SidebarPage provider={{ defaultOpen: false }} sidebar={{ collapsible: 'icon' }} />,
        );
        await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
        await expect
          .element(screen.getByRole('button', { name: 'Documents' }))
          .toHaveAttribute('data-trigger-disabled');
      });

      it('gives its className to the sheet, and stands at the side that side says', async () => {
        const screen = await render(<SidebarPage sidebar={{ side: 'right', className: 'w-64' }} />);
        await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
        const sheet = screen.getByRole('dialog', { name: 'Sidebar' });
        await expect
          .poll(() => sheet.element().getBoundingClientRect().right)
          .toBe(window.innerWidth);
        expect(sheet.element().getBoundingClientRect().width).toBe(256);
      });
    });
  });

  describe('SidebarTrigger()', () => {
    it('is a 24 px square button with a panel icon, named Toggle Sidebar', async () => {
      const screen = await render(<SidebarPage />);
      const trigger = screen.getByRole('button', { name: 'Toggle Sidebar' }).last();
      const rect = trigger.element().getBoundingClientRect();
      expect([rect.width, rect.height]).toEqual([24, 24]);
      expect(trigger.element().querySelector('.lucide-panel-left')).not.toBeNull();
      await expect.element(trigger).toHaveAttribute('data-slot', 'sidebar-trigger');
    });

    it("runs a caller's onClick, and then toggles the sidebar", async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <SidebarProvider>
          <Sidebar />
          <SidebarTrigger onClick={onClick} />
        </SidebarProvider>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
    });
  });

  describe('SidebarRail()', () => {
    it('is a button on the edge toward the page, which the keyboard skips', async () => {
      const screen = await render(<SidebarPage />);
      const rail = screen.getByRole('button', { name: 'Toggle Sidebar' }).first();
      await expect.element(rail).toHaveAttribute('data-slot', 'sidebar-rail');
      await expect.element(rail).toHaveAttribute('tabindex', '-1');
      await expect.element(rail).toHaveAttribute('type', 'button');
      // It is centered on the inner edge of the sidebar's 1 px border, at 255 px.
      const rect = rail.element().getBoundingClientRect();
      expect([rect.left, rect.width]).toEqual([247, 16]);
      expect(getComputedStyle(rail.element()).cursor).toBe('w-resize');
    });

    it("runs a caller's onClick, and then toggles the sidebar", async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <SidebarProvider>
          <Sidebar>
            <SidebarRail onClick={onClick} />
          </Sidebar>
        </SidebarProvider>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Toggle Sidebar' }));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(sidebarRoot().dataset['state']).toBe('collapsed');
    });

    it('stands on the edge toward the page, when the side is right', async () => {
      const screen = await render(<SidebarPage sidebar={{ side: 'right' }} />);
      const rail = screen.getByRole('button', { name: 'Toggle Sidebar' }).first();
      const rect = rail.element().getBoundingClientRect();
      // It is centered on the inner edge of the sidebar's 1 px border, at 769 px.
      expect([rect.left, rect.width]).toEqual([761, 16]);
      expect(getComputedStyle(rail.element()).cursor).toBe('e-resize');
    });

    it('points its cursor the other way while the sidebar is collapsed', async () => {
      const screen = await render(<SidebarPage provider={{ defaultOpen: false }} />);
      const rail = screen.getByRole('button', { name: 'Toggle Sidebar' }).first();
      expect(getComputedStyle(rail.element()).cursor).toBe('e-resize');
    });
  });

  describe('SidebarInset()', () => {
    it('is the main content on the background color, filling the rest of the row', async () => {
      const screen = await render(<SidebarPage />);
      const inset = screen.getByRole('main');
      expect(getComputedStyle(inset.element()).backgroundColor).toBe(themeColor('--background'));
      expect(inset.element().getBoundingClientRect().right).toBe(window.innerWidth);
    });
  });

  describe('SidebarInput()', () => {
    it('is a text field 28 px tall, as wide as the header', async () => {
      const screen = await render(<SidebarPage />);
      const input = screen.getByPlaceholder('Search').element();
      expect(input.getBoundingClientRect().height).toBe(28);
      expect(input.getBoundingClientRect().width).toBe(256 - 1 - 16);
    });
  });

  describe('SidebarHeader()', () => {
    it('is a column with a padding and a gap of 8 px', async () => {
      const screen = await render(<SidebarPage />);
      const style = getComputedStyle(screen.getByTestId('header').element());
      expect([style.flexDirection, style.padding, style.rowGap]).toEqual(['column', '8px', '8px']);
    });
  });

  describe('SidebarFooter()', () => {
    it('is a column with a padding and a gap of 8 px, at the bottom', async () => {
      const screen = await render(<SidebarPage />);
      const footer = screen.getByTestId('footer').element();
      const style = getComputedStyle(footer);
      expect([style.flexDirection, style.padding, style.rowGap]).toEqual(['column', '8px', '8px']);
      expect(footer.getBoundingClientRect().bottom).toBe(window.innerHeight);
    });
  });

  describe('SidebarSeparator()', () => {
    it('is a line in the sidebar border color, 8 px from its sides', async () => {
      const screen = await render(<SidebarPage />);
      const separator = screen.getByTestId('separator').element();
      const style = getComputedStyle(separator);
      expect(style.backgroundColor).toBe(themeColor('--sidebar-border'));
      expect([style.marginLeft, style.marginRight]).toEqual(['8px', '8px']);
      expect(separator.getBoundingClientRect().height).toBe(1);
      expect(separator.getBoundingClientRect().width).toBe(256 - 1 - 16);
    });
  });

  describe('SidebarContent()', () => {
    it('fills the free height and scrolls without a scrollbar', async () => {
      const screen = await render(<SidebarPage />);
      const style = getComputedStyle(screen.getByTestId('content').element());
      expect(style.flexGrow).toBe('1');
      expect(style.overflowY).toBe('auto');
      expect(style.scrollbarWidth).toBe('none');
    });
  });

  describe('SidebarGroup()', () => {
    it('has a padding of 4 px above and below and 8 px at its sides', async () => {
      const screen = await render(<SidebarPage />);
      const style = getComputedStyle(screen.getByTestId('group').element());
      expect([style.paddingTop, style.paddingRight]).toEqual(['4px', '8px']);
    });
  });

  describe('SidebarGroupLabel()', () => {
    it('is 28 px tall in small, dimmed text', async () => {
      const screen = await render(<SidebarPage />);
      const label = screen.getByTestId('label').element();
      expect(label.getBoundingClientRect().height).toBe(28);
      expect(getComputedStyle(label).fontSize).toBe('12px');
      expect(getComputedStyle(label).opacity).toBe('1');
    });

    it('renders as the element of render', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarGroupLabel render={<Heading />}>Files</SidebarGroupLabel>
        </InSidebar>,
      );
      await expect.element(screen.getByRole('heading', { name: 'Files' })).toBeVisible();
    });
  });

  describe('SidebarGroupAction()', () => {
    it('is a plain 20 px square button in the middle of the label, at the right', async () => {
      const screen = await render(<SidebarPage />);
      const action = screen.getByRole('button', { name: 'Add a folder' }).element();
      const rect = action.getBoundingClientRect();
      expect([rect.width, rect.height]).toEqual([20, 20]);
      expect(centerY(action)).toBe(centerY(screen.getByTestId('label').element()));
      expect(action.getAttribute('type')).toBe('button');
    });
  });

  describe('SidebarGroupContent()', () => {
    it('is in small text', async () => {
      const screen = await render(<SidebarPage />);
      expect(getComputedStyle(screen.getByTestId('group-content').element()).fontSize).toBe('12px');
    });
  });

  describe('SidebarMenu()', () => {
    it('is a list of its items', async () => {
      const screen = await render(<SidebarPage />);
      expect(screen.getByRole('list').first().element().tagName).toBe('UL');
      expect(screen.getByRole('listitem').elements().length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('SidebarMenuItem()', () => {
    it('is an item of the list', async () => {
      const screen = await render(<SidebarPage />);
      expect(screen.getByRole('listitem').first().element().tagName).toBe('LI');
    });
  });

  describe('SidebarMenuButton()', () => {
    it('is a plain button 28 px tall, on the accent colors while it is active', async () => {
      const screen = await render(<SidebarPage />);
      const active = screen.getByRole('button', { name: 'Documents' });
      await expect.element(active).toHaveAttribute('type', 'button');
      await expect.element(active).toHaveAttribute('data-active');
      expect(active.element().getBoundingClientRect().height).toBe(28);
      expect(getComputedStyle(active.element()).backgroundColor).toBe(
        themeColor('--sidebar-accent'),
      );
      const other = screen.getByRole('button', { name: 'Photos' });
      await expect.element(other).not.toHaveAttribute('data-active');
      expect(getComputedStyle(other.element()).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      await other.hover();
      await expect
        .poll(() => getComputedStyle(other.element()).backgroundColor)
        .toBe(themeColor('--sidebar-accent'));
    });

    it('leaves room at its right for an action', async () => {
      const screen = await render(<SidebarPage />);
      const withAction = screen.getByRole('button', { name: 'Photos' }).element();
      expect(getComputedStyle(withAction).paddingRight).toBe('32px');
      const without = screen.getByRole('button', { name: 'Documents' }).element();
      expect(getComputedStyle(without).paddingRight).toBe('8px');
    });

    interface Example {
      readonly description: string;
      readonly size: SidebarMenuButtonSize;
      readonly expected: number;
    }
    const EXAMPLES: readonly Example[] = [
      { description: 'is 24 px tall when small', size: 'sm', expected: 24 },
      { description: 'is 44 px tall when large', size: 'lg', expected: 44 },
    ];
    for (const { description, size, expected } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <InSidebar>
            <SidebarMenuItem>
              <SidebarMenuButton size={size}>Documents</SidebarMenuButton>
            </SidebarMenuItem>
          </InSidebar>,
        );
        const button = screen.getByRole('button', { name: 'Documents' });
        await expect.element(button).toHaveAttribute('data-size', size);
        expect(button.element().getBoundingClientRect().height).toBe(expected);
      });
    }

    it('is on the background with a line around it, when its look is outline', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuButton variant='outline'>Documents</SidebarMenuButton>
          </SidebarMenuItem>
        </InSidebar>,
      );
      const style = getComputedStyle(screen.getByRole('button', { name: 'Documents' }).element());
      expect(style.backgroundColor).toBe(themeColor('--background'));
      expect(style.boxShadow).not.toBe('none');
    });

    it('renders as the element of render, such as a link', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href='#documents' />}>Documents</SidebarMenuButton>
          </SidebarMenuItem>
        </InSidebar>,
      );
      const link = screen.getByRole('link', { name: 'Documents' });
      await expect.element(link).toHaveAttribute('href', '#documents');
      await expect.element(link).not.toHaveAttribute('type');
      expect(link.element().getBoundingClientRect().height).toBe(28);
    });

    it('dims while it is disabled', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuButton disabled>Documents</SidebarMenuButton>
          </SidebarMenuItem>
        </InSidebar>,
      );
      expect(
        getComputedStyle(screen.getByRole('button', { name: 'Documents' }).element()).opacity,
      ).toBe('0.5');
    });

    it("lets a caller's class win over its own", async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuButton className='h-10'>Documents</SidebarMenuButton>
          </SidebarMenuItem>
        </InSidebar>,
      );
      expect(
        screen.getByRole('button', { name: 'Documents' }).element().getBoundingClientRect().height,
      ).toBe(40);
    });
  });

  describe('SidebarMenuAction()', () => {
    interface Example {
      readonly description: string;
      readonly size: SidebarMenuButtonSize;
    }
    const EXAMPLES: readonly Example[] = [
      { description: 'stands in the middle of a default button', size: 'default' },
      { description: 'stands in the middle of a small button', size: 'sm' },
      { description: 'stands in the middle of a large button', size: 'lg' },
    ];
    for (const { description, size } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <InSidebar>
            <SidebarMenuItem>
              <SidebarMenuButton size={size}>Documents</SidebarMenuButton>
              <SidebarMenuAction aria-label='More'>
                <Ellipsis />
              </SidebarMenuAction>
            </SidebarMenuItem>
          </InSidebar>,
        );
        const button = screen.getByRole('button', { name: 'Documents' }).element();
        const action = screen.getByRole('button', { name: 'More' }).element();
        expect(centerY(action)).toBe(centerY(button));
        expect(action.getBoundingClientRect().right).toBe(button.getBoundingClientRect().right - 4);
        expect(action.getAttribute('type')).toBe('button');
      });
    }

    it('shows only while its item has the pointer, with showOnHover', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuButton>Documents</SidebarMenuButton>
            <SidebarMenuAction aria-label='More' showOnHover>
              <Ellipsis />
            </SidebarMenuAction>
          </SidebarMenuItem>
        </InSidebar>,
      );
      const action = screen.getByRole('button', { name: 'More' }).element();
      expect(getComputedStyle(action).opacity).toBe('0');
      await screen.getByRole('button', { name: 'Documents' }).hover();
      await expect.poll(() => getComputedStyle(action).opacity).toBe('1');
    });

    it('shows while its collapsible is open, with showOnHover', async () => {
      const screen = await render(
        <InSidebar>
          <Collapsible defaultOpen render={<SidebarMenuItem />}>
            <SidebarMenuButton>Documents</SidebarMenuButton>
            <SidebarMenuAction aria-label='Hide' showOnHover render={<CollapsibleTrigger />}>
              <Ellipsis />
            </SidebarMenuAction>
          </Collapsible>
          <SidebarMenuItem>
            <SidebarMenuButton>Photos</SidebarMenuButton>
            <SidebarMenuAction aria-label='More' showOnHover>
              <Ellipsis />
            </SidebarMenuAction>
          </SidebarMenuItem>
        </InSidebar>,
      );
      // The pointer goes to the other item, so that only the open panel shows it.
      await screen.getByRole('button', { name: 'Photos' }).hover();
      const open = screen.getByRole('button', { name: 'Hide' });
      await expect.element(open).toHaveAttribute('data-panel-open');
      expect(getComputedStyle(open.element()).opacity).toBe('1');
    });

    it("lets a caller's top win over its own", async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuButton>Documents</SidebarMenuButton>
            <SidebarMenuAction aria-label='More' className='top-0'>
              <Ellipsis />
            </SidebarMenuAction>
          </SidebarMenuItem>
        </InSidebar>,
      );
      const button = screen.getByRole('button', { name: 'Documents' }).element();
      const action = screen.getByRole('button', { name: 'More' }).element();
      expect(action.getBoundingClientRect().top).toBe(button.getBoundingClientRect().top);
    });
  });

  describe('SidebarMenuBadge()', () => {
    it('stands in the middle of its button at the right, and lets the pointer through', async () => {
      const screen = await render(<SidebarPage />);
      const badge = screen.getByTestId('badge').element();
      const button = screen.getByRole('button', { name: 'Documents' }).element();
      expect(centerY(badge)).toBe(centerY(button));
      expect(badge.getBoundingClientRect().height).toBe(20);
      expect(getComputedStyle(badge).pointerEvents).toBe('none');
      expect(getComputedStyle(badge).color).toBe(themeColor('--sidebar-accent-foreground'));
    });
  });

  describe('SidebarMenuSkeleton()', () => {
    it('is a row 28 px tall of a text skeleton as wide as textWidth says', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuSkeleton data-testid='skeleton' textWidth='50%' />
          </SidebarMenuItem>
        </InSidebar>,
      );
      const row = screen.getByTestId('skeleton').element();
      expect(row.getBoundingClientRect().height).toBe(28);
      const text = row.querySelector('[data-sidebar="menu-skeleton-text"]');
      const rowContent = row.getBoundingClientRect().width - 16;
      expect(text?.getBoundingClientRect().width).toBe(rowContent / 2);
      expect(row.querySelector('[data-sidebar="menu-skeleton-icon"]')).toBeNull();
    });

    it('has an icon skeleton with showIcon, and a text that fills the row without textWidth', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuSkeleton data-testid='skeleton' showIcon />
          </SidebarMenuItem>
        </InSidebar>,
      );
      const row = screen.getByTestId('skeleton').element();
      const icon = row.querySelector('[data-sidebar="menu-skeleton-icon"]');
      expect(icon?.getBoundingClientRect().width).toBe(16);
      const text = row.querySelector('[data-sidebar="menu-skeleton-text"]');
      expect(text?.getBoundingClientRect().width).toBe(
        row.getBoundingClientRect().width - 16 - 16 - 8,
      );
    });
  });

  describe('SidebarMenuSub()', () => {
    it('is an indented list with a line in the sidebar border color at its left', async () => {
      const screen = await render(<SidebarPage />);
      const sub = screen.getByTestId('sub').element();
      const style = getComputedStyle(sub);
      expect(sub.tagName).toBe('UL');
      expect(style.borderLeftWidth).toBe('1px');
      expect(style.borderLeftColor).toBe(themeColor('--sidebar-border'));
      expect(style.marginLeft).toBe('14px');
    });
  });

  describe('SidebarMenuSubItem()', () => {
    it('is an item of the submenu', async () => {
      const screen = await render(<SidebarPage />);
      const link = screen.getByRole('link', { name: 'Drafts' }).element();
      expect(link.parentElement?.tagName).toBe('LI');
      expect(link.parentElement?.dataset['slot']).toBe('sidebar-menu-sub-item');
    });
  });

  describe('SidebarMenuSubButton()', () => {
    it('is a link 24 px tall, on the accent colors while it is active', async () => {
      const screen = await render(<SidebarPage />);
      const link = screen.getByRole('link', { name: 'Drafts' });
      await expect.element(link).toHaveAttribute('href', '#drafts');
      await expect.element(link).toHaveAttribute('data-active');
      await expect.element(link).toHaveAttribute('data-size', 'md');
      expect(link.element().getBoundingClientRect().height).toBe(24);
      expect(getComputedStyle(link.element()).backgroundColor).toBe(themeColor('--sidebar-accent'));
    });

    it('holds its size in data-size, and renders as the element of render', async () => {
      const screen = await render(
        <InSidebar>
          <SidebarMenuItem>
            <SidebarMenuSub>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton size='sm' render={<Link href='#shared' />}>
                  Shared
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </SidebarMenuItem>
        </InSidebar>,
      );
      const link = screen.getByRole('link', { name: 'Shared' });
      await expect.element(link).toHaveAttribute('data-size', 'sm');
      await expect.element(link).not.toHaveAttribute('data-active');
    });
  });
});
