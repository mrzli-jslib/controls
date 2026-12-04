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

const MARKETS = [
  { href: '#stocks', title: 'Stocks', description: 'Shares listed in the United States.' },
  { href: '#etfs', title: 'ETFs', description: 'Funds that trade as shares do.' },
  { href: '#futures', title: 'Futures', description: 'Contracts on indexes and goods.' },
  { href: '#crypto', title: 'Crypto', description: 'Coins, traded around the clock.' },
] as const;

function SiteNavigation() {
  return (
    <div className='m-4'>
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Markets</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className='grid w-96 grid-cols-2 gap-1'>
                {MARKETS.map((market) => (
                  <li key={market.href}>
                    <NavigationMenuLink href={market.href} className='flex-col items-start gap-0.5'>
                      <span className='font-medium'>{market.title}</span>
                      <span className='text-muted-foreground'>{market.description}</span>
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
                  <NavigationMenuLink href='#screener'>Screener</NavigationMenuLink>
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
    await userEvent.hover(canvas.getByRole('button', { name: 'Markets' }));
    const stocks = await screen.findByRole('link', { name: /Stocks/ });
    // The popup fades in, so the link is visible once the transition has
    // started to show it.
    await waitFor(async () => {
      await expect(stocks).toBeVisible();
    });
  },
};
