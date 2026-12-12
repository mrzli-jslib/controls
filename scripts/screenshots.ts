/// <reference lib="dom" />
// The callbacks of `page.evaluate` run in the browser, so they use its types.
/**
 * Makes the screenshots on the group pages in `docs/controls/`: one PNG per
 * control in `docs/controls/images/`, in the dark theme, from the library's
 * Storybook stories. Run it with `bun scripts/screenshots.ts`. It starts
 * Storybook on its own port, takes every screenshot in Playwright's Chromium,
 * and stops Storybook. Rerunning it replaces every image.
 *
 * Options:
 * - `--only a,b` takes only the screenshots with these names.
 * - `--url <url>` uses a Storybook that already runs there, and leaves it
 *   running, instead of starting one.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { chromium, type Page } from 'playwright';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'docs', 'controls', 'images');
const STORYBOOK_PORT = 6016;
const PAD = 16;
const SCALE = 2;
const SETTLE_MS = 700;
// Storybook gets this many tries, half a second apart, to start.
const START_ATTEMPTS = 240;

interface Step {
  readonly action: 'click' | 'rightClick' | 'hover';
  // A Playwright selector, such as `role=button[name="Open"]`.
  readonly selector: string;
}

interface Shot {
  // The image's file name, without `.png`.
  readonly name: string;
  // The story's id, such as `overlays-dialog--playground`.
  readonly story: string;
  // What to do in the story before the screenshot, such as opening a popup.
  readonly steps?: readonly Step[];
  // The elements to crop to, as a union. The default is what the story
  // renders in the page.
  readonly clip?: readonly string[];
  // The viewport, `[width, height]`. The default is narrow, so that a block
  // that fills the page's width stays small.
  readonly viewport?: readonly [number, number];
}

const click = (selector: string): Step => ({ action: 'click', selector });
const hover = (selector: string): Step => ({ action: 'hover', selector });
const button = (name: string): string => `role=button[name="${name}"]`;

const DIALOG = '[role=dialog]';
const MENU = '[role=menu]';
const LISTBOX = '[role=listbox]';

const SHOTS: readonly Shot[] = [
  // Buttons and toggles.
  { name: 'button', story: 'actions-button--all-looks' },
  { name: 'button-group', story: 'actions-button-group--with-separator' },
  { name: 'icon-button', story: 'actions-icon-button--all-looks' },
  { name: 'text-button', story: 'actions-text-button--in-text' },
  { name: 'toggle', story: 'actions-toggle--all-looks' },
  { name: 'toggle-group', story: 'actions-toggle-group--all-looks' },

  // Inputs and forms.
  { name: 'input', story: 'inputs-input--playground' },
  { name: 'textarea', story: 'inputs-textarea--filled' },
  { name: 'draft-field', story: 'inputs-draft-field--playground' },
  { name: 'input-group', story: 'inputs-input-group--with-text-and-button' },
  { name: 'input-otp', story: 'inputs-input-otp--filled-when-typed' },
  { name: 'native-select', story: 'inputs-native-select--all-looks' },
  {
    name: 'select',
    story: 'inputs-select--playground',
    steps: [click('role=combobox[name="Unit"]')],
    clip: ['role=combobox[name="Unit"]', LISTBOX],
  },
  { name: 'checkbox', story: 'inputs-checkbox--playground' },
  { name: 'radio-group', story: 'inputs-radio-group--playground' },
  { name: 'slider', story: 'inputs-slider--range' },
  { name: 'switch', story: 'inputs-switch--all-looks' },
  { name: 'label', story: 'forms-label--with-input' },
  { name: 'field', story: 'forms-field--in-a-set' },
  { name: 'calendar', story: 'inputs-calendar--playground' },
  { name: 'date-field', story: 'inputs-date-field--playground' },

  // Overlays.
  {
    name: 'dialog',
    story: 'overlays-dialog--playground',
    steps: [click(button('Delete the set'))],
    clip: [DIALOG],
  },
  {
    name: 'alert-dialog',
    story: 'overlays-alert-dialog--open-with-media',
    clip: ['[role=alertdialog]'],
  },
  {
    name: 'sheet',
    story: 'overlays-sheet--playground',
    steps: [click(button('Settings'))],
    viewport: [640, 360],
    clip: [DIALOG],
  },
  {
    name: 'drawer',
    story: 'overlays-drawer--playground',
    steps: [click(button('Filters'))],
    clip: [DIALOG],
  },
  {
    name: 'popover',
    story: 'overlays-popover--playground',
    steps: [click(button('Filters'))],
    clip: [button('Filters'), '[data-slot=popover-content]'],
  },
  {
    name: 'hover-card',
    story: 'overlays-hover-card--playground',
    steps: [hover('a[href="#apple"]')],
    clip: ['a[href="#apple"]', '[data-slot=hover-card-content]'],
  },
  {
    name: 'tooltip',
    story: 'overlays-tooltip--playground',
    steps: [hover(button('Hover me'))],
    clip: [button('Hover me'), '[data-slot=tooltip-content]'],
  },

  // Menus and command.
  { name: 'command', story: 'menus-and-navigation-command--playground' },
  {
    name: 'combobox',
    story: 'inputs-combobox--playground',
    steps: [click('role=combobox')],
    clip: ['role=combobox', '[role=listbox]'],
  },
  {
    name: 'dropdown-menu',
    story: 'menus-and-navigation-dropdown-menu--playground',
    steps: [click(button('Actions'))],
    clip: [button('Actions'), MENU],
  },
  {
    name: 'context-menu',
    story: 'menus-and-navigation-context-menu--playground',
    steps: [{ action: 'rightClick', selector: '[data-slot=context-menu-trigger]' }],
    clip: ['[data-slot=context-menu-trigger]', MENU],
  },
  {
    name: 'menubar',
    story: 'menus-and-navigation-menubar--playground',
    steps: [click('role=menuitem[name="File"]')],
    clip: ['[role=menubar]', MENU],
  },

  // Navigation.
  {
    name: 'navigation-menu',
    story: 'menus-and-navigation-navigation-menu--playground',
    steps: [hover('role=button[name="Fruits"]')],
    clip: ['[data-slot=navigation-menu]', '[data-slot=navigation-menu-content]'],
  },
  { name: 'tabs', story: 'menus-and-navigation-tabs--playground' },
  { name: 'breadcrumb', story: 'menus-and-navigation-breadcrumb--with-ellipsis' },
  { name: 'pagination', story: 'menus-and-navigation-pagination--second-page-is-current' },
  {
    name: 'sidebar',
    story: 'menus-and-navigation-sidebar--playground',
    viewport: [900, 560],
    clip: ['body'],
  },

  // Layout.
  { name: 'separator', story: 'layout-separator--horizontal' },
  { name: 'aspect-ratio', story: 'layout-aspect-ratio--wide' },
  { name: 'scroll-area', story: 'layout-scroll-area--vertical' },
  { name: 'resizable', story: 'layout-resizable--playground' },
  { name: 'collapsible', story: 'layout-collapsible--playground' },
  { name: 'accordion', story: 'layout-accordion--playground' },
  { name: 'card', story: 'data-display-card--default' },
  { name: 'carousel', story: 'data-display-carousel--playground', clip: ['#storybook-root'] },
  { name: 'item', story: 'data-display-item--in-a-group' },
  { name: 'empty', story: 'data-display-empty--default' },
  { name: 'fading-scroll', story: 'layout-fading-scroll--long' },

  // Feedback and display.
  { name: 'heading', story: 'data-display-heading--with-title' },
  { name: 'alert', story: 'feedback-alert--destructive' },
  {
    name: 'toast',
    story: 'feedback-toast--every-type',
    // The pointer spreads the stacked toasts out.
    steps: [hover('[data-slot=toast]')],
    viewport: [640, 560],
    clip: ['[data-slot=toast]'],
  },
  { name: 'progress', story: 'feedback-progress--default' },
  { name: 'skeleton', story: 'feedback-skeleton--card-placeholder' },
  { name: 'spinner', story: 'feedback-spinner--in-button' },
  { name: 'badge', story: 'data-display-badge--variants' },
  { name: 'avatar', story: 'data-display-avatar--group' },
  { name: 'kbd', story: 'data-display-kbd--group' },

  // Chat.
  { name: 'message', story: 'chat-message--conversation' },
  { name: 'bubble', story: 'chat-bubble--looks' },
  { name: 'attachment', story: 'chat-attachment--states' },
  { name: 'marker', story: 'chat-marker--separator' },
  { name: 'trace', story: 'chat-trace--statuses' },
  { name: 'code-block', story: 'chat-code-block--highlighted' },
  { name: 'message-scroller', story: 'chat-message-scroller--playground' },
  { name: 'questionnaire', story: 'chat-questionnaire--playground' },

  // Data and tables.
  { name: 'table', story: 'data-display-table--default' },
  { name: 'sortable-head', story: 'data-display-sortable-head--directions' },
  { name: 'chart', story: 'data-display-chart--bars' },
  { name: 'virtual-list', story: 'data-display-virtual-list--playground' },
];

function parseOptions(args: readonly string[]): {
  readonly only: readonly string[] | undefined;
  readonly url: string | undefined;
} {
  const unknownFlag = args.find(
    (arg) => arg.startsWith('--') && !['--only', '--url'].includes(arg),
  );
  if (unknownFlag !== undefined) {
    throw new Error(`Unknown option ${unknownFlag}. Options are --only and --url.`);
  }
  const valueOf = (flag: string): string | undefined => {
    const index = args.indexOf(flag);
    if (index === -1) {
      return undefined;
    }
    const value = args[index + 1];
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`${flag} needs a value.`);
    }
    return value;
  };
  return { only: valueOf('--only')?.split(','), url: valueOf('--url') };
}

async function isUp(url: string): Promise<boolean> {
  try {
    return (await fetch(`${url}/index.json`)).ok;
  } catch {
    return false;
  }
}

async function waitForStorybook(url: string): Promise<void> {
  for (let attempt = 0; attempt < START_ATTEMPTS; attempt += 1) {
    if (await isUp(url)) {
      return;
    }
    await sleep(500);
  }
  throw new Error(`Storybook did not start at ${url}.`);
}

// The union of the boxes of the elements that the selectors match, in the
// page's coordinates, or of what the story renders when there are none.
async function boxOf(page: Page, selectors: readonly string[] | undefined) {
  const boxes = [];
  for (const selector of selectors ?? ['#storybook-root > *']) {
    for (const element of await page.locator(selector).all()) {
      const box = await element.boundingBox();
      if (box !== null && box.width > 0 && box.height > 0) {
        boxes.push(box);
      }
    }
  }
  if (boxes.length === 0) {
    throw new Error(`Nothing to crop to: ${(selectors ?? ['the story']).join(', ')}.`);
  }
  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { left, top, right, bottom };
}

async function takeShot(page: Page, baseUrl: string, shot: Shot): Promise<void> {
  const [width, height] = shot.viewport ?? [640, 480];
  await page.setViewportSize({ width, height });
  await page.goto(`${baseUrl}/iframe.html?id=${shot.story}&viewMode=story`, {
    waitUntil: 'load',
  });
  await page.waitForSelector('body.sb-show-main', { state: 'attached', timeout: 60_000 });
  // The theme keys its dark colors on the `dark` class of the page, which the
  // Storybook toolbar's theme switch sets too. The theme sets no style of the
  // page itself, so the page gets the theme's colors, as an app does.
  // Storybook's theme decorator resets the class when it renders again, so an
  // observer puts it back.
  await page.evaluate(() => {
    const root = document.documentElement;
    const keepDark = (): void => {
      if (!root.classList.contains('dark')) {
        root.classList.add('dark');
      }
    };
    new MutationObserver(keepDark).observe(root, { attributes: true, attributeFilter: ['class'] });
    keepDark();
  });
  await page.addStyleTag({
    content: 'body { background: var(--background); color: var(--foreground); }',
  });
  await page.evaluate(() => document.fonts.ready);
  for (const step of shot.steps ?? []) {
    const target = page.locator(step.selector).first();
    switch (step.action) {
      case 'click': {
        await target.click();
        break;
      }
      case 'rightClick': {
        await target.click({ button: 'right' });
        break;
      }
      case 'hover': {
        await target.hover();
        break;
      }
    }
  }
  await page.waitForTimeout(SETTLE_MS);
  const box = await boxOf(page, shot.clip);
  const scroll = await page.evaluate(() => ({ left: window.scrollX, top: window.scrollY }));
  const clipLeft = Math.max(0, box.left + scroll.left - PAD);
  const clipTop = Math.max(0, box.top + scroll.top - PAD);
  await page.screenshot({
    path: join(OUT_DIR, `${shot.name}.png`),
    fullPage: true,
    clip: {
      // Playwright names the corner `x` and `y`.
      // oxlint-disable-next-line id-length
      x: clipLeft,
      // oxlint-disable-next-line id-length
      y: clipTop,
      width: box.right + scroll.left + PAD - clipLeft,
      height: box.bottom + scroll.top + PAD - clipTop,
    },
  });
}

async function main(args: readonly string[]): Promise<void> {
  const options = parseOptions(args);
  const shots = SHOTS.filter(
    (shot) => options.only === undefined || options.only.includes(shot.name),
  );
  const unknown = (options.only ?? []).filter((name) => !SHOTS.some((shot) => shot.name === name));
  if (unknown.length > 0) {
    throw new Error(`No screenshot is named ${unknown.join(', ')}.`);
  }

  const baseUrl = options.url ?? `http://localhost:${STORYBOOK_PORT}`;
  if (options.url === undefined && (await isUp(baseUrl))) {
    throw new Error(`Something already serves ${baseUrl}. Stop it, or pass it as --url.`);
  }
  const storybook =
    options.url === undefined
      ? spawn('bunx', ['storybook', 'dev', '--ci', '--port', String(STORYBOOK_PORT)], {
          cwd: ROOT,
          stdio: 'ignore',
        })
      : undefined;
  const failures: string[] = [];
  try {
    if (storybook !== undefined) {
      // Rejects with the error when the process cannot start.
      await once(storybook, 'spawn');
    }
    await waitForStorybook(baseUrl);
    await mkdir(OUT_DIR, { recursive: true });
    const browser = await chromium.launch();
    try {
      const context = await browser.newContext({ deviceScaleFactor: SCALE });
      const page = await context.newPage();
      for (const shot of shots) {
        try {
          await takeShot(page, baseUrl, shot);
          console.log(`ok ${shot.name}`);
        } catch (error) {
          failures.push(shot.name);
          console.error(`FAILED ${shot.name}: ${String(error)}`);
        }
      }
    } finally {
      await browser.close();
    }
  } finally {
    storybook?.kill();
  }
  if (failures.length > 0) {
    throw new Error(`Failed: ${failures.join(', ')}.`);
  }
}

// This is the script's entry point, which reads the command line once and
// passes it down.
// oxlint-disable-next-line no-restricted-properties
await main(process.argv.slice(2));
