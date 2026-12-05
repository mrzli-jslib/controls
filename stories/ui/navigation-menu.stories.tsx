import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '../../src';

const meta: Meta<typeof NavigationMenu> = {
  title: 'Menus and navigation/Navigation menu',
  component: NavigationMenu,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

const GROUPS = [
  { href: '#citrus', title: 'Citrus', description: 'Oranges, lemons and limes.' },
  { href: '#berries', title: 'Berries', description: 'Small fruits that grow on bushes.' },
  { href: '#melons', title: 'Melons', description: 'Large fruits with a thick rind.' },
  { href: '#tropical', title: 'Tropical', description: 'Fruits from warm climates.' },
] as const;

function SiteNavigation() {
  return (
    <div className='m-4'>
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Fruits</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className='grid w-96 grid-cols-2 gap-1'>
                {GROUPS.map((group) => (
                  <li key={group.href}>
                    <NavigationMenuLink href={group.href} className='flex-col items-start gap-0.5'>
                      <span className='font-medium'>{group.title}</span>
                      <span className='text-muted-foreground'>{group.description}</span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Tools</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className='flex w-48 flex-col gap-1'>
                <li>
                  <NavigationMenuLink href='#guides'>Guides</NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href='#alerts' active>
                    Alerts
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href='#docs' className={navigationMenuTriggerStyle()}>
              Docs
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}

// Triggers and a link in the look of a trigger, with no content open.
export const Closed: Story = {
  render: () => <SiteNavigation />,
};

// The pointer on a trigger opens its content in a popup below it.
export const OpensOnHover: Story = {
  render: () => <SiteNavigation />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('button', { name: 'Fruits' }));
    const citrus = await screen.findByRole('link', { name: /Citrus/ });
    // The popup fades in, so the link is visible once the transition has
    // started to show it.
    await waitFor(async () => {
      await expect(citrus).toBeVisible();
    });
  },
};
