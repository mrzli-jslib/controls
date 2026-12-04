import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '../../../src/ui/navigation-menu';
import { navigationMenuTriggerStyle } from '../../../src/ui/navigation-menu-trigger-style';

describe('navigation-menu-trigger-style', () => {
  describe('navigationMenuTriggerStyle()', () => {
    it('gives a link in the list the look of a trigger', async () => {
      const screen = await render(
        <div className='p-20'>
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Markets</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href='#stocks'>Stocks</NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href='#docs' className={navigationMenuTriggerStyle()}>
                  Docs
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>,
      );
      const docs = screen.getByRole('link', { name: 'Docs' });
      const trigger = screen.getByRole('button', { name: 'Markets' });
      expect(docs.element().getBoundingClientRect().height).toBe(28);
      expect(docs.element().getBoundingClientRect().height).toBe(
        trigger.element().getBoundingClientRect().height,
      );
      await expect.element(docs).toHaveStyle({ fontWeight: '500' });
    });
  });
});
