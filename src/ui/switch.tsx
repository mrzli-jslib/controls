import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';
import type { SwitchSize } from './switch-sizes';

// Adapted from shadcn's switch (base-mira), fetched 2026-12-03. Its sizes are
// in switch-sizes.ts, and its track and thumb have corners that follow the
// theme's radius, where shadcn's are rounded-full.

// The track's size by the size prop, in code so that a height or a width in
// className wins over it.
const SIZE_CLASSES = {
  default: 'h-[16.6px] w-[28px]',
  sm: 'h-[14px] w-[24px]',
} satisfies Record<SwitchSize, string>;

/**
 * The props of `Switch`: Base UI's switch root's, and its size.
 *
 * @example
 * const props: SwitchProps = { size: 'sm', defaultChecked: true };
 */
export interface SwitchProps extends StyledProps<SwitchPrimitive.Root.Props> {
  /** The size, `'default'` when left out. */
  readonly size?: SwitchSize;
}

/**
 * A switch, Base UI's: an element with the switch role, which is on or off, and
 * whose thumb moves between the two. It is named by a `<label>` around it, or
 * by `aria-label`.
 *
 * @param props The switch's props.
 * @returns The switch.
 *
 * @example
 * <label className='flex items-center gap-1.5'>
 *   <Switch checked={live} onCheckedChange={setLive} />
 *   Live updates
 * </label>
 */
export function Switch({ className, size = 'default', ...props }: SwitchProps): ReactNode {
  return (
    <SwitchPrimitive.Root
      data-slot='switch'
      data-size={size}
      className={cn(
        'peer group/switch relative inline-flex shrink-0 items-center rounded-lg border border-transparent transition-all outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50 data-unchecked:bg-input dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 dark:data-unchecked:bg-input/80',
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot='switch-thumb'
        className='pointer-events-none block rounded-lg bg-background ring-0 transition-transform group-data-[size=default]/switch:size-3.5 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground'
      />
    </SwitchPrimitive.Root>
  );
}
