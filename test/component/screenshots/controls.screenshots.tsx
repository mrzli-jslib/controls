// Makes the screenshots on the group pages in `docs/controls/`: one PNG per
// control in `docs/controls/images/`, in the dark theme, from the library's
// stories. `bun run screenshots` runs it, and `bun run screenshots -t <pattern>`
// takes only the screenshots whose names match the pattern. Each test renders
// the story of an entry in `SHOTS` as Storybook shows it, does what the entry
// says, such as opening a popup, and saves the screenshot of the control,
// which replaces the image.
/// <reference types="vite/client" />
// Loads the library's styles. Vite's client types declare the CSS import.
import '../../../.storybook/preview.css';
import { beforeAll, expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import preview from '../../../.storybook/preview';
import * as DateField from '../../../stories/date/date-field.stories';
import * as DraftField from '../../../stories/draft-field.stories';
import * as FadingScroll from '../../../stories/fading-scroll.stories';
import * as Heading from '../../../stories/heading.stories';
import * as IconButton from '../../../stories/icon-button.stories';
import * as SortableHead from '../../../stories/sortable-head.stories';
import * as TextButton from '../../../stories/text-button.stories';
import * as Accordion from '../../../stories/ui/accordion.stories';
import * as AlertDialog from '../../../stories/ui/alert-dialog.stories';
import * as Alert from '../../../stories/ui/alert.stories';
import * as AspectRatio from '../../../stories/ui/aspect-ratio.stories';
import * as Attachment from '../../../stories/ui/attachment.stories';
import * as Avatar from '../../../stories/ui/avatar.stories';
import * as Badge from '../../../stories/ui/badge.stories';
import * as Breadcrumb from '../../../stories/ui/breadcrumb.stories';
import * as Bubble from '../../../stories/ui/bubble.stories';
import * as ButtonGroup from '../../../stories/ui/button-group.stories';
import * as Button from '../../../stories/ui/button.stories';
import * as Calendar from '../../../stories/ui/calendar.stories';
import * as Card from '../../../stories/ui/card.stories';
import * as Carousel from '../../../stories/ui/carousel.stories';
import * as Chart from '../../../stories/ui/chart.stories';
import * as Checkbox from '../../../stories/ui/checkbox.stories';
import * as CodeBlock from '../../../stories/ui/code-block.stories';
import * as Collapsible from '../../../stories/ui/collapsible.stories';
import * as Combobox from '../../../stories/ui/combobox.stories';
import * as Command from '../../../stories/ui/command.stories';
import * as ContextMenu from '../../../stories/ui/context-menu.stories';
import * as Dialog from '../../../stories/ui/dialog.stories';
import * as Drawer from '../../../stories/ui/drawer.stories';
import * as DropdownMenu from '../../../stories/ui/dropdown-menu.stories';
import * as Empty from '../../../stories/ui/empty.stories';
import * as Field from '../../../stories/ui/field.stories';
import * as HoverCard from '../../../stories/ui/hover-card.stories';
import * as InputGroup from '../../../stories/ui/input-group.stories';
import * as InputOtp from '../../../stories/ui/input-otp.stories';
import * as Input from '../../../stories/ui/input.stories';
import * as Item from '../../../stories/ui/item.stories';
import * as Kbd from '../../../stories/ui/kbd.stories';
import * as Label from '../../../stories/ui/label.stories';
import * as Marker from '../../../stories/ui/marker.stories';
import * as Menubar from '../../../stories/ui/menubar.stories';
import * as MessageScroller from '../../../stories/ui/message-scroller.stories';
import * as Message from '../../../stories/ui/message.stories';
import * as NativeSelect from '../../../stories/ui/native-select.stories';
import * as NavigationMenu from '../../../stories/ui/navigation-menu.stories';
import * as Pagination from '../../../stories/ui/pagination.stories';
import * as Popover from '../../../stories/ui/popover.stories';
import * as Progress from '../../../stories/ui/progress.stories';
import * as Questionnaire from '../../../stories/ui/questionnaire.stories';
import * as RadioGroup from '../../../stories/ui/radio-group.stories';
import * as Resizable from '../../../stories/ui/resizable.stories';
import * as ScrollArea from '../../../stories/ui/scroll-area.stories';
import * as Select from '../../../stories/ui/select.stories';
import * as Separator from '../../../stories/ui/separator.stories';
import * as Sheet from '../../../stories/ui/sheet.stories';
import * as Sidebar from '../../../stories/ui/sidebar.stories';
import * as Skeleton from '../../../stories/ui/skeleton.stories';
import * as Slider from '../../../stories/ui/slider.stories';
import * as Spinner from '../../../stories/ui/spinner.stories';
import * as Switch from '../../../stories/ui/switch.stories';
import * as Table from '../../../stories/ui/table.stories';
import * as Tabs from '../../../stories/ui/tabs.stories';
import * as Textarea from '../../../stories/ui/textarea.stories';
import * as Toast from '../../../stories/ui/toast.stories';
import * as ToggleGroup from '../../../stories/ui/toggle-group.stories';
import * as Toggle from '../../../stories/ui/toggle.stories';
import * as Tooltip from '../../../stories/ui/tooltip.stories';
import * as Trace from '../../../stories/ui/trace.stories';
import * as VirtualList from '../../../stories/virtual-list.stories';

// The images' folder, relative to this file, as `page.screenshot` takes it.
const OUT_DIR = '../../../docs/controls/images';
// The space around the control in an image, in CSS pixels.
const PAD = 16;
// How long a story gets, after its steps, to finish its transitions.
const SETTLE_MS = 700;

// The part of a story that a screenshot uses. A story of a stories file is
// one.
interface ShotStory {
  extend(input: {
    readonly args: Readonly<Record<string, unknown>>;
    readonly globals: { readonly theme: string };
    readonly beforeEach: (context: { readonly parameters: StoryParameters }) => void;
  }): {
    run(context: { readonly canvasElement: HTMLElement }): Promise<void>;
  };
}

// The parameters of a story that a screenshot reads.
interface StoryParameters {
  readonly layout?: string;
}

// Finds elements in the page, such as the ones to crop to.
type Target = () => readonly Element[];

interface Step {
  readonly action: 'click' | 'rightClick' | 'hover';
  // The element to act on is the first that the target finds.
  readonly target: Target;
}

interface Shot {
  // The image's file name, without `.png`.
  readonly name: string;
  readonly story: ShotStory;
  // Args that replace the story's own. A Playground story keeps a popup's
  // state in an arg, such as `open`, which only Storybook updates, so its
  // shot sets the arg to `undefined`, and the popup keeps its own state and
  // opens from its trigger.
  readonly args?: Readonly<Record<string, unknown>>;
  // What to do in the story before the screenshot, such as opening a popup.
  readonly steps?: readonly Step[];
  // The elements to crop to, as a union. The default is what the story
  // renders in its root.
  readonly clip?: readonly Target[];
  // The viewport, `[width, height]`. The default is narrow, so that a block
  // that fills the page's width stays small.
  readonly viewport?: readonly [number, number];
  // Whether the story renders only popups, in portals, and nothing in the
  // root.
  readonly onlyPopups?: boolean;
}

// The element that each story renders in, as Storybook's own root.
const ROOT_ID = 'storybook-root';

const css =
  (selector: string): Target =>
  () => [...document.querySelectorAll(selector)];
const role =
  (name: 'button' | 'combobox' | 'menuitem', label?: string): Target =>
  () =>
    page.getByRole(name, label === undefined ? {} : { name: label }).elements();
const button = (label: string): Target => role('button', label);
const click = (target: Target): Step => ({ action: 'click', target });
const hover = (target: Target): Step => ({ action: 'hover', target });

const DIALOG = css('[role=dialog]');
const MENU = css('[role=menu]');
const LISTBOX = css('[role=listbox]');
const ROOT_CHILDREN = css(`#${ROOT_ID} > *`);

const SHOTS: readonly Shot[] = [
  // Buttons and toggles.
  { name: 'button', story: Button.AllLooks },
  { name: 'button-group', story: ButtonGroup.WithSeparator },
  { name: 'icon-button', story: IconButton.AllLooks },
  { name: 'text-button', story: TextButton.InText },
  { name: 'toggle', story: Toggle.AllLooks },
  { name: 'toggle-group', story: ToggleGroup.AllLooks },

  // Inputs and forms.
  { name: 'input', story: Input.Playground },
  { name: 'textarea', story: Textarea.Filled },
  { name: 'draft-field', story: DraftField.Playground },
  { name: 'input-group', story: InputGroup.WithTextAndButton },
  { name: 'input-otp', story: InputOtp.FilledWhenTyped },
  { name: 'native-select', story: NativeSelect.AllLooks },
  {
    name: 'select',
    story: Select.Playground,
    steps: [click(role('combobox', 'Unit'))],
    clip: [role('combobox', 'Unit'), LISTBOX],
  },
  { name: 'checkbox', story: Checkbox.Playground },
  { name: 'radio-group', story: RadioGroup.Playground },
  { name: 'slider', story: Slider.Range },
  { name: 'switch', story: Switch.AllLooks },
  { name: 'label', story: Label.WithInput },
  { name: 'field', story: Field.InASet },
  { name: 'calendar', story: Calendar.Playground },
  { name: 'date-field', story: DateField.Playground },

  // Overlays.
  {
    name: 'dialog',
    story: Dialog.Playground,
    args: { open: undefined },
    steps: [click(button('Delete the set'))],
    clip: [DIALOG],
  },
  {
    name: 'alert-dialog',
    onlyPopups: true,
    story: AlertDialog.OpenWithMedia,
    clip: [css('[role=alertdialog]')],
  },
  {
    name: 'sheet',
    story: Sheet.Playground,
    args: { open: undefined },
    steps: [click(button('Settings'))],
    viewport: [640, 360],
    clip: [DIALOG],
  },
  {
    name: 'drawer',
    story: Drawer.Playground,
    args: { open: undefined },
    steps: [click(button('Filters'))],
    clip: [DIALOG],
  },
  {
    name: 'popover',
    story: Popover.Playground,
    args: { open: undefined },
    steps: [click(button('Filters'))],
    clip: [button('Filters'), css('[data-slot=popover-content]')],
  },
  {
    name: 'hover-card',
    story: HoverCard.Playground,
    args: { open: undefined },
    steps: [hover(css('a[href="#apple"]'))],
    clip: [css('a[href="#apple"]'), css('[data-slot=hover-card-content]')],
  },
  {
    name: 'tooltip',
    story: Tooltip.Playground,
    args: { open: undefined },
    steps: [hover(button('Hover me'))],
    clip: [button('Hover me'), css('[data-slot=tooltip-content]')],
  },

  // Menus and command.
  { name: 'command', story: Command.Playground },
  {
    name: 'combobox',
    story: Combobox.Playground,
    steps: [click(role('combobox'))],
    clip: [role('combobox'), LISTBOX],
  },
  {
    name: 'dropdown-menu',
    story: DropdownMenu.Playground,
    args: { open: undefined },
    steps: [click(button('Actions'))],
    clip: [button('Actions'), MENU],
  },
  {
    name: 'context-menu',
    story: ContextMenu.Playground,
    args: { open: undefined },
    steps: [{ action: 'rightClick', target: css('[data-slot=context-menu-trigger]') }],
    clip: [css('[data-slot=context-menu-trigger]'), MENU],
  },
  {
    name: 'menubar',
    story: Menubar.Playground,
    steps: [click(role('menuitem', 'File'))],
    clip: [css('[role=menubar]'), MENU],
  },

  // Navigation.
  {
    name: 'navigation-menu',
    story: NavigationMenu.Playground,
    args: { value: undefined },
    steps: [hover(button('Fruits'))],
    clip: [css('[data-slot=navigation-menu]'), css('[data-slot=navigation-menu-content]')],
  },
  { name: 'tabs', story: Tabs.Playground },
  { name: 'breadcrumb', story: Breadcrumb.WithEllipsis },
  { name: 'pagination', story: Pagination.SecondPageIsCurrent },
  {
    name: 'sidebar',
    story: Sidebar.Playground,
    viewport: [900, 560],
    clip: [css('body')],
  },

  // Layout.
  { name: 'separator', story: Separator.Horizontal },
  { name: 'aspect-ratio', story: AspectRatio.Wide },
  { name: 'scroll-area', story: ScrollArea.Vertical },
  { name: 'resizable', story: Resizable.Playground },
  { name: 'collapsible', story: Collapsible.Playground },
  { name: 'accordion', story: Accordion.Playground },
  { name: 'card', story: Card.Default },
  { name: 'carousel', story: Carousel.Playground, clip: [css(`#${ROOT_ID}`)] },
  { name: 'item', story: Item.InAGroup },
  { name: 'empty', story: Empty.Default },
  { name: 'fading-scroll', story: FadingScroll.Long },

  // Feedback and display.
  { name: 'heading', story: Heading.WithTitle },
  { name: 'alert', story: Alert.Destructive },
  {
    name: 'toast',
    onlyPopups: true,
    story: Toast.EveryType,
    // The pointer spreads the stacked toasts out.
    steps: [hover(css('[data-slot=toast]'))],
    viewport: [640, 560],
    clip: [css('[data-slot=toast]')],
  },
  { name: 'progress', story: Progress.Default },
  { name: 'skeleton', story: Skeleton.CardPlaceholder },
  { name: 'spinner', story: Spinner.InButton },
  { name: 'badge', story: Badge.Variants },
  { name: 'avatar', story: Avatar.Group },
  { name: 'kbd', story: Kbd.Group },

  // Chat.
  { name: 'message', story: Message.Conversation },
  { name: 'bubble', story: Bubble.Looks },
  { name: 'attachment', story: Attachment.States },
  { name: 'marker', story: Marker.Separator },
  { name: 'trace', story: Trace.Statuses },
  { name: 'code-block', story: CodeBlock.Highlighted },
  { name: 'message-scroller', story: MessageScroller.Playground },
  { name: 'questionnaire', story: Questionnaire.Playground },

  // Data and tables.
  { name: 'table', story: Table.Default },
  { name: 'sortable-head', story: SortableHead.Directions },
  { name: 'chart', story: Chart.Bars },
  { name: 'virtual-list', story: VirtualList.Playground },
];

interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

// The union of the boxes of the elements that the targets find, in the
// page's coordinates.
function boxOf(targets: readonly Target[]): Box {
  const boxes = targets
    .flatMap((target) => target())
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.height > 0);
  if (boxes.length === 0) {
    throw new Error('Nothing to crop to.');
  }
  return {
    left: Math.min(...boxes.map((rect) => rect.left)) + window.scrollX,
    top: Math.min(...boxes.map((rect) => rect.top)) + window.scrollY,
    right: Math.max(...boxes.map((rect) => rect.right)) + window.scrollX,
    bottom: Math.max(...boxes.map((rect) => rect.bottom)) + window.scrollY,
  };
}

// The area of the image: the box and the space around it, within the page.
function frameOf(box: Box, bounds: { readonly width: number; readonly height: number }): Box {
  return {
    left: Math.max(0, box.left - PAD),
    top: Math.max(0, box.top - PAD),
    right: Math.min(bounds.width, box.right + PAD),
    bottom: Math.min(bounds.height, box.bottom + PAD),
  };
}

// The area of the shot's image in the page as it is now.
function frameOfShot(shot: Shot): Box {
  return frameOf(boxOf(shot.clip ?? [ROOT_CHILDREN]), {
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
  });
}

// The area of the shot's image, after the viewport grows to hold it, as the
// screenshot shows only what is within the viewport. A control wider or
// taller than the viewport, such as a wide grid of buttons, needs that.
async function fitViewport(shot: Shot, width: number, height: number): Promise<Box> {
  const frame = frameOfShot(shot);
  if (frame.right <= width && frame.bottom <= height) {
    return frame;
  }
  await page.viewport(
    Math.max(width, Math.ceil(frame.right)),
    Math.max(height, Math.ceil(frame.bottom)),
  );
  await sleep(SETTLE_MS);
  return frameOfShot(shot);
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

// Moves the pointer to the viewport's bottom right corner, away from what a
// story renders at the top, so that no control shows its hover look unless a
// step hovers it. It hovers a 16 px probe in the corner, as the component
// tests' setup does, even when the story before covers it, such as with a
// dialog's backdrop.
async function movePointerAway(): Promise<void> {
  const probe = document.createElement('div');
  probe.style.position = 'fixed';
  probe.style.right = '0';
  probe.style.bottom = '0';
  probe.style.width = '16px';
  probe.style.height = '16px';
  document.body.append(probe);
  try {
    await userEvent.hover(probe, { force: true });
  } finally {
    probe.remove();
  }
}

// Makes the browser show the focus ring of an element that a script focuses,
// such as the first button of a dialog that opens, as on a page that the user
// has not clicked yet. Storybook shows each story in a new page, while the
// clicks of the shots before would make the browser hide that ring here. A
// key press shows that the user uses the keyboard. This relies on Chromium's
// heuristic for `:focus-visible`, which the browser decides.
async function showFocusAsOnANewPage(): Promise<void> {
  await userEvent.keyboard('{Shift}');
}

// Sets the space around the story from its layout parameter, as Storybook
// does, which pads the page by 1rem in the default `padded` layout and not at
// all in the `fullscreen` one. The `centered` layout, which also centers the
// story, is not reproduced. It runs as the story's beforeEach, before the
// story renders.
function applyLayout({ parameters }: { readonly parameters: StoryParameters }): void {
  const layout = parameters.layout ?? 'padded';
  if (layout !== 'padded' && layout !== 'fullscreen') {
    throw new Error(`The ${layout} layout has no screenshots.`);
  }
  document.body.style.padding = layout === 'fullscreen' ? '0' : '1rem';
}

async function act(step: Step): Promise<void> {
  const [element] = step.target();
  if (element === undefined) {
    throw new Error(`Nothing to ${step.action}.`);
  }
  switch (step.action) {
    case 'click': {
      await userEvent.click(element);
      break;
    }
    case 'rightClick': {
      await userEvent.click(element, { button: 'right' });
      break;
    }
    case 'hover': {
      await userEvent.hover(element);
      break;
    }
  }
}

const root = document.createElement('div');
root.id = ROOT_ID;

// Storybook's setup for the stories, which its portable stories need before
// they run.
beforeAll(preview.composed.beforeAll);

beforeAll(() => {
  document.body.append(root);
  // The page gets the theme's colors, as an app does, since the theme sets
  // no style of the page itself.
  document.body.style.background = 'var(--background)';
  document.body.style.color = 'var(--foreground)';
});

// The elements of the page other than the root, such as a story's portals.
function otherElements(): readonly Element[] {
  return [...document.body.children].filter((element) => element !== root);
}

// Whether an element or anything in it takes up area within the viewport.
// A library's portal is often a wrapper whose popup is positioned out of the
// flow, so the wrapper alone has no area. An element that a library keeps
// off the screen to measure text, such as Recharts' measurement span, does
// not show.
function shows(element: Element): boolean {
  return [element, ...element.querySelectorAll('*')].some((part) => {
    const box = part.getBoundingClientRect();
    return (
      box.width > 0 &&
      box.height > 0 &&
      box.right > 0 &&
      box.bottom > 0 &&
      box.left < window.innerWidth &&
      box.top < window.innerHeight
    );
  });
}

async function takeShot(shot: Shot): Promise<void> {
  const [width, height] = shot.viewport ?? [640, 480];
  await page.viewport(width, height);
  await movePointerAway();
  await showFocusAsOnANewPage();
  // The `theme` global selects the dark theme, as the toolbar's theme
  // switch does, which puts the `dark` class on the page. Running the story
  // renders it and runs its play function, as Storybook does.
  //
  // This relies on two behaviors of Storybook's portable stories that its
  // docs don't describe: `run()` renders into the `canvasElement` it is
  // given, and it tears down the story that ran before, portals included,
  // before it renders. A story that renders only popups, such as an alert
  // dialog, leaves the root empty and renders into portals. The checks after
  // it fail when either behavior changes. Some parts may stay on the page,
  // such as a library's hidden helper elements, but none that shows.
  const before = otherElements();
  await shot.story
    .extend({ args: shot.args ?? {}, globals: { theme: 'dark' }, beforeEach: applyLayout })
    .run({ canvasElement: root });
  const added = otherElements().filter((element) => !before.includes(element));
  expect(
    shot.onlyPopups === true ? added.length : root.childElementCount,
    'the story renders',
  ).toBeGreaterThan(0);
  expect(
    before.filter((element) => element.isConnected && shows(element)),
    'the story that ran before leaves nothing that shows',
  ).toEqual([]);
  await document.fonts.ready;
  for (const step of shot.steps ?? []) {
    await act(step);
  }
  await sleep(SETTLE_MS);
  const frame = await fitViewport(shot, width, height);
  // The image is what the page shows within this transparent element,
  // which lies over the area.
  const area = document.createElement('div');
  area.style.position = 'absolute';
  area.style.left = `${frame.left}px`;
  area.style.top = `${frame.top}px`;
  area.style.width = `${frame.right - frame.left}px`;
  area.style.height = `${frame.bottom - frame.top}px`;
  area.style.pointerEvents = 'none';
  document.body.append(area);
  try {
    await page.screenshot({ element: area, path: `${OUT_DIR}/${shot.name}.png` });
  } finally {
    area.remove();
  }
}

test.for(SHOTS)('$name', takeShot);
