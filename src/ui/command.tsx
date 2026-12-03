import { Command as CommandPrimitive } from 'cmdk';
import { Check, Search } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog';

// Adapted from shadcn's command (base-mira), fetched 2026-12-03, with the look
// of shadcn's input group (base-mira, fetched the same day) around its input,
// its magnifier only drawn, and its focus ring shown while the input has the
// focus, which shadcn's selector for the group's own input misses: compact,
// with less padding, the list's scroll bar shown, the dialog's hidden title and
// description inside its popup, and the states of cmdk's items matched by
// their values, data-selected="true" and data-disabled="true", since cmdk also
// writes "false". The corners follow the theme's radius.

/**
 * A searchable list, cmdk's: typing in its `CommandInput` filters the
 * `CommandItem`s of its `CommandList`, and the arrow keys move the selected
 * item.
 *
 * @param props The props of cmdk's command, such as `value`, `onValueChange`,
 * `filter` and `shouldFilter`.
 * @returns The command.
 *
 * @example
 * <Command className='w-48 border border-border'>
 *   <CommandInput placeholder='Symbol' />
 *   <CommandList>
 *     <CommandEmpty>No such symbol</CommandEmpty>
 *     <CommandGroup heading='Stocks'>
 *       <CommandItem onSelect={open}>AAPL</CommandItem>
 *       <CommandItem onSelect={open}>MSFT</CommandItem>
 *     </CommandGroup>
 *   </CommandList>
 * </Command>
 */
export function Command({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive>): ReactNode {
  return (
    <CommandPrimitive
      data-slot='command'
      className={cn(
        'flex size-full flex-col overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `CommandDialog`: those of a `Dialog`, the title and the
 * description that name it for assistive technology, and its content's.
 *
 * @example
 * const props: CommandDialogProps = { title: 'Go to', children: undefined };
 */
export interface CommandDialogProps extends Omit<ComponentProps<typeof Dialog>, 'children'> {
  /** The dialog's title, read out but not shown, `'Command Palette'` when left out. */
  readonly title?: string;
  /** The dialog's description, read out but not shown, `'Search for a command to run...'` when left out. */
  readonly description?: string;
  /** The classes of the dialog's box. */
  readonly className?: string;
  /** Whether the dialog has a close button, `false` when left out. */
  readonly showCloseButton?: boolean;
  /** The dialog's content, a `Command`. */
  readonly children: ReactNode;
}

/**
 * A `Command` in a `Dialog`, in the upper third of the page, such as a command
 * palette.
 *
 * @param props The dialog's props.
 * @returns The dialog.
 *
 * @example
 * <CommandDialog open={open} onOpenChange={setOpen}>
 *   <Command>
 *     <CommandInput placeholder='Go to' />
 *     <CommandList>
 *       <CommandItem onSelect={openSettings}>Settings</CommandItem>
 *     </CommandList>
 *   </Command>
 * </CommandDialog>
 */
export function CommandDialog({
  title = 'Command Palette',
  description = 'Search for a command to run...',
  children,
  className,
  showCloseButton = false,
  ...props
}: CommandDialogProps): ReactNode {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn('top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0', className)}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className='sr-only'>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

/**
 * The search field of a `Command`, with a magnifier before it. What it holds
 * filters the command's items.
 *
 * @param props The props of cmdk's input, such as `value`, `onValueChange` and
 * `placeholder`.
 * @returns The field.
 *
 * @example
 * <CommandInput placeholder='Symbol' />
 */
export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Input>): ReactNode {
  return (
    <div data-slot='command-input-wrapper' className='p-1 pb-0'>
      <div
        data-slot='input-group'
        className='group/input-group relative flex h-7 w-full min-w-0 items-center rounded-md border border-input bg-input/20 transition-colors outline-none has-[[data-slot=command-input]:focus-visible]:border-ring has-[[data-slot=command-input]:focus-visible]:ring-2 has-[[data-slot=command-input]:focus-visible]:ring-ring/30 has-[[data-slot=command-input][aria-invalid=true]]:border-destructive has-[[data-slot=command-input][aria-invalid=true]]:ring-2 has-[[data-slot=command-input][aria-invalid=true]]:ring-destructive/20 dark:bg-input/30 dark:has-[[data-slot=command-input][aria-invalid=true]]:ring-destructive/40'
      >
        <CommandPrimitive.Input
          data-slot='command-input'
          className={cn(
            'w-full pr-1.5 text-xs/relaxed outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
            className,
          )}
          {...props}
        />
        <div
          data-slot='input-group-addon'
          className='order-first flex h-auto items-center justify-center py-1.5 pl-2 text-muted-foreground select-none'
        >
          <Search className='size-3.5 shrink-0 opacity-50' aria-hidden='true' />
        </div>
      </div>
    </div>
  );
}

/**
 * The list of a `Command`'s items, which scrolls once it is taller than 18 rem.
 *
 * @param props The props of cmdk's list.
 * @returns The list.
 *
 * @example
 * <CommandList>
 *   <CommandItem>AAPL</CommandItem>
 * </CommandList>
 */
export function CommandList({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.List>): ReactNode {
  return (
    <CommandPrimitive.List
      data-slot='command-list'
      className={cn(
        'max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none',
        className,
      )}
      {...props}
    />
  );
}

/**
 * What a `CommandList` shows while no item matches the search.
 *
 * @param props The props of cmdk's empty.
 * @returns The text, while no item matches.
 *
 * @example
 * <CommandEmpty>No such symbol</CommandEmpty>
 */
export function CommandEmpty({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Empty>): ReactNode {
  return (
    <CommandPrimitive.Empty
      data-slot='command-empty'
      className={cn('py-3 text-center text-xs/relaxed', className)}
      {...props}
    />
  );
}

/**
 * A group of a `CommandList`'s items, under a muted `heading`.
 *
 * @param props The props of cmdk's group, such as `heading`.
 * @returns The group.
 *
 * @example
 * <CommandGroup heading='Stocks'>
 *   <CommandItem>AAPL</CommandItem>
 * </CommandGroup>
 */
export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Group>): ReactNode {
  return (
    <CommandPrimitive.Group
      data-slot='command-group'
      className={cn(
        'overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A line between the groups or items of a `CommandList`.
 *
 * @param props The props of cmdk's separator.
 * @returns The line.
 *
 * @example
 * <CommandSeparator />
 */
export function CommandSeparator({
  className,
  ...props
}: ComponentProps<typeof CommandPrimitive.Separator>): ReactNode {
  return (
    <CommandPrimitive.Separator
      data-slot='command-separator'
      className={cn('-mx-1 my-1 h-px bg-border/50', className)}
      {...props}
    />
  );
}

/**
 * An item of a `CommandList`, on the muted background while selected, chosen by
 * a click or by Enter. A check mark at its end shows while `data-checked` is
 * `true`, unless it has a `CommandShortcut`.
 *
 * @param props The props of cmdk's item, such as `value`, `onSelect` and
 * `disabled`.
 * @returns The item.
 *
 * @example
 * <CommandItem value='aapl' onSelect={open} data-checked={current === 'aapl'}>
 *   AAPL
 * </CommandItem>
 */
export function CommandItem({
  className,
  children,
  ...props
}: ComponentProps<typeof CommandPrimitive.Item>): ReactNode {
  return (
    <CommandPrimitive.Item
      data-slot='command-item'
      className={cn(
        "group/command-item relative flex min-h-7 cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none in-data-[slot=dialog-content]:rounded-md data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-muted data-[selected=true]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 data-[selected=true]:*:[svg]:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <Check className='ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100' />
    </CommandPrimitive.Item>
  );
}

/**
 * The keys of a `CommandItem`'s shortcut, at its end.
 *
 * @param props The `<span>`'s props.
 * @returns The shortcut.
 *
 * @example
 * <CommandItem>
 *   Settings
 *   <CommandShortcut>⌘S</CommandShortcut>
 * </CommandItem>
 */
export function CommandShortcut({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='command-shortcut'
      className={cn(
        'ml-auto text-[0.625rem] tracking-widest text-muted-foreground group-data-[selected=true]/command-item:text-foreground',
        className,
      )}
      {...props}
    />
  );
}
