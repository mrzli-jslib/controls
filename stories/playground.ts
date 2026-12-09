import { useArgs } from 'storybook/preview-api';

import type { PopoverContentProps } from '../src';

/**
 * The sides of its trigger that a popup (a popover, hover card or tooltip) can
 * show at, for the `options` of a `side` control. Base UI's positioner takes
 * these.
 */
export const POPUP_SIDES: readonly NonNullable<PopoverContentProps['side']>[] = [
  'top',
  'right',
  'bottom',
  'left',
  'inline-start',
  'inline-end',
];

/**
 * How a popup lines up along its side of the trigger, for the `options` of an
 * `align` control.
 */
export const POPUP_ALIGNS: readonly NonNullable<PopoverContentProps['align']>[] = [
  'start',
  'center',
  'end',
];

/**
 * Makes a change handler out of a Playground arg's name: the handler writes
 * its first parameter to that arg, so the control and Storybook's Controls
 * panel show the same value, after it calls `action`, the story's `fn()` for
 * the handler, so that the Actions panel logs the change. With `toArg`, the
 * handler writes what `toArg` returns for its parameters instead.
 */
export type WriteBack = <Params extends readonly unknown[]>(
  name: string,
  action?: (...params: Params) => void,
  toArg?: (...params: Params) => unknown,
) => (...params: Params) => void;

/**
 * Returns the `WriteBack` of the story whose render function calls it.
 *
 * It calls Storybook's `useArgs`, so call it only where Storybook's hooks are
 * allowed, in a story's render function, and not in the same render function
 * as one of React's hooks.
 *
 * @returns The function that makes the handlers.
 *
 * @example
 * render: function Render(args) {
 *   const writeBack = useWriteBack();
 *   return <Switch {...args} onCheckedChange={writeBack('checked', args.onCheckedChange)} />;
 * },
 */
export function useWriteBack(): WriteBack {
  const [, updateArgs] = useArgs();
  return (name, action, toArg) =>
    (...params) => {
      action?.(...params);
      updateArgs({ [name]: toArg === undefined ? params[0] : toArg(...params) });
    };
}
