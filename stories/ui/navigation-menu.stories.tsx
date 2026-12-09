import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  type NavigationMenuProps,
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

function SiteNavigation(
  props: Pick<
    NavigationMenuProps<string>,
    'align' | 'closeDelay' | 'delay' | 'onValueChange' | 'value'
  >,
) {
  return (
    <div className='m-4'>
      <NavigationMenu {...props}>
        <NavigationMenuList>
          <NavigationMenuItem value='fruits'>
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
          <NavigationMenuItem value='tools'>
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

// The navigation as on a page. The value of the open content is an arg, which
// every change of the menu writes back.
export const Playground: Story = {
  // Base UI's `null` is a controlled menu with no content open.
  // oxlint-disable-next-line unicorn/no-null
  args: { value: null },
  argTypes: { align: { control: 'inline-radio', options: ['start', 'center', 'end'] } },
  render: function Render({ value, align, delay, closeDelay }) {
    const [, updateArgs] = useArgs();
    return (
      <SiteNavigation
        align={align}
        delay={delay}
        closeDelay={closeDelay}
        // oxlint-disable-next-line unicorn/no-null
        value={typeof value === 'string' ? value : null}
        onValueChange={(newValue) => {
          updateArgs({ value: newValue });
        }}
      />
    );
  },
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
