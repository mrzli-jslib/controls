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
 * Makes a change handler out of a Playground arg's name. The handler first
 * calls `action`, the story's `fn()` for the handler, so that the Actions
 * panel logs the change, then writes a value to the arg, so the control and
 * Storybook's Controls panel show the same value. The value is the handler's
 * first parameter, or what `toArg` returns for the handler's parameters.
 */
export interface WriteBack<Args> {
  <Name extends keyof Args & string, Params extends readonly [Args[Name], ...unknown[]]>(
    name: Name,
    options?: {
      readonly action?: ((...params: Params) => void) | undefined;
      readonly toArg?: undefined;
    },
  ): (...params: Params) => void;
  <Name extends keyof Args & string, Params extends readonly unknown[]>(
    name: Name,
    options: {
      readonly action?: ((...params: Params) => void) | undefined;
      readonly toArg: (...params: Params) => Args[Name];
    },
  ): (...params: Params) => void;
}

/**
 * Returns the `WriteBack` of the story whose render function calls it, for
 * the story's args type, such as `useWriteBack<typeof args>()`.
 *
 * It calls Storybook's `useArgs`, so call it only where Storybook's hooks are
 * allowed, in a story's render function, and not in the same render function
 * as one of React's hooks.
 *
 * @returns The function that makes the handlers.
 *
 * @example
 * render: function Render(args) {
 *   const writeBack = useWriteBack<typeof args>();
 *   return (
 *     <Switch {...args} onCheckedChange={writeBack('checked', { action: args.onCheckedChange })} />
 *   );
 * },
 */
export function useWriteBack<Args>(): WriteBack<Args> {
  const [, updateArgs] = useArgs();
  function writeBack<
    Name extends keyof Args & string,
    Params extends readonly [Args[Name], ...unknown[]],
  >(
    name: Name,
    options?: {
      readonly action?: ((...params: Params) => void) | undefined;
      readonly toArg?: undefined;
    },
  ): (...params: Params) => void;
  function writeBack<Name extends keyof Args & string, Params extends readonly unknown[]>(
    name: Name,
    options: {
      readonly action?: ((...params: Params) => void) | undefined;
      readonly toArg: (...params: Params) => Args[Name];
    },
  ): (...params: Params) => void;
  function writeBack(
    name: string,
    options?: {
      readonly action?: ((...params: never[]) => void) | undefined;
      readonly toArg?: ((...params: never[]) => unknown) | undefined;
    },
  ): (...params: never[]) => void {
    return (...params) => {
      options?.action?.(...params);
      updateArgs({ [name]: options?.toArg === undefined ? params[0] : options.toArg(...params) });
    };
  }
  return writeBack;
}
