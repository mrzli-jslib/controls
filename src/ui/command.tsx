import { Autocomplete } from '@base-ui/react/autocomplete';
import { Check, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import {
  checkCommandItems,
  checkCommandItemTexts,
  checkCommandText,
  commandItemText,
  filterCommandItems,
} from './command-filter';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's command (base-mira), fetched 2026-12-03, and built on
// Base UI's autocomplete in its inline mode in place of cmdk: the items come
// as data, through `items`, the command finds those that match the typed text
// and gives them to the autocomplete as its filtered items, which the list
// renders, a group's label and its items are parts of their own, as Base UI
// has them, and the states of the items are Base UI's data-highlighted and
// data-disabled. Its input has the look of shadcn's input group (base-mira,
// fetched the same day), its magnifier only drawn, and its focus ring shown
// while the input has the focus, which shadcn's selector for the group's own
// input misses. Compact, with less padding, the list's scroll bar shown, and
// the dialog's hidden title and description inside its popup. The corners
// follow the theme's radius.

// The props of Base UI's autocomplete root that the command sets: those that
// make it a list shown in place, always open, with its first item highlighted,
// and the highlight kept while the pointer is outside the list, and the
// filtered items, which the command finds itself.
type CommandFixedProp =
  | 'inline'
  | 'open'
  | 'defaultOpen'
  | 'onOpenChange'
  | 'onOpenChangeComplete'
  | 'actionsRef'
  | 'modal'
  | 'openOnInputClick'
  | 'mode'
  | 'autoHighlight'
  | 'keepHighlight'
  | 'filteredItems';

// The props of Base UI's autocomplete root that the command takes in a form of
// its own, because it finds the items that match itself.
type CommandOwnProp =
  | 'items'
  | 'value'
  | 'defaultValue'
  | 'filter'
  | 'itemToStringValue'
  | 'locale';

// The props of Base UI's autocomplete root that the command leaves out: those
// that Base UI's docs describe only for the autocomplete's own filtering,
// which the command replaces, and that its own matching doesn't use. Base
// UI's docs don't say that `limit` applies to filtered items given from
// outside.
type CommandDroppedProp = 'limit';

// The props that a flat and a grouped command share, for items of type TItem.
interface CommandBaseProps<TItem> extends Omit<
  Autocomplete.Root.Props<TItem>,
  CommandFixedProp | CommandOwnProp | CommandDroppedProp
> {
  /** The typed text, for a command whose caller keeps it, with `onValueChange`. */
  readonly value?: string;
  /** The typed text at first, for a command that keeps it, `''` when left out. */
  readonly defaultValue?: string;
  /**
   * Whether an item matches the typed text, which has no spaces at its ends,
   * given the function that makes the item's text. When left out, an item
   * matches when its text contains the typed text, as the `contains` of Base
   * UI's `Autocomplete.useFilter()` decides, in `locale`. While the typed text
   * is empty or only spaces, every item shows, and `filter` is not called.
   */
  readonly filter?: (item: TItem, query: string, itemToString: (item: TItem) => string) => boolean;
  /**
   * The text of an item, which the typed text is matched against. When left
   * out, it is the item itself when the item is a string, or its `label` when
   * it is an object with a string `label`, such as `{ value, label }`.
   */
  readonly itemToStringValue?: (item: TItem) => string;
  /**
   * The locale in which an item's text is compared with the typed text when
   * `filter` is left out. When `locale` is left out, it is the user's runtime
   * locale.
   */
  readonly locale?: Intl.LocalesArgument;
  /** The classes of the command's box. */
  readonly className?: string;
}

/**
 * The props of a `Command` whose items are a flat list: its items, the typed
 * text and how items match it, the classes of its box, and the other props of
 * Base UI's autocomplete root, such as `onValueChange`, except those that make
 * it a command and `limit`.
 *
 * @template TItem The type of an item.
 *
 * @example
 * const props: CommandProps<string> = { items: ['AAPL', 'MSFT'] };
 */
export interface CommandProps<TItem> extends CommandBaseProps<TItem> {
  /** The items, which the `CommandList` renders while they match the typed text. */
  readonly items: readonly TItem[];
}

/**
 * The props of a `Command` whose items are in groups: its groups, the typed
 * text and how items match it, the classes of its box, and the other props of
 * Base UI's autocomplete root, such as `onValueChange`, except those that make
 * it a command and `limit`.
 *
 * @template TGroup The type of a group, which holds its items in `items`.
 *
 * @example
 * const props: CommandGroupedProps<{ label: string; items: string[] }> = {
 *   items: [{ label: 'Stocks', items: ['AAPL', 'MSFT'] }],
 * };
 */
export interface CommandGroupedProps<
  TGroup extends { readonly items: readonly unknown[] },
> extends CommandBaseProps<TGroup['items'][number]> {
  /**
   * The groups, each with its items in `items`, which the `CommandList`
   * renders while some of their items match the typed text, each with only
   * those.
   */
  readonly items: readonly TGroup[];
}

/**
 * A searchable list of commands, Base UI's autocomplete shown in place: its
 * `CommandList` renders the groups that hold items that match what is typed
 * in its `CommandInput`, each with only those items. The first item that
 * matches is highlighted, and the arrow keys move the highlight. A click on an
 * item, or Enter while it is highlighted, runs its `onClick`, and leaves the
 * typed text as it is.
 *
 * @template TGroup The type of a group, which holds its items in `items`.
 * @param props The command's props, with the groups in `items`.
 * @returns The command.
 * @throws {Error} When `items` is not an array or holds both groups and other
 * entries, an item is neither a string nor an object with a string `label`
 * while `itemToStringValue` is left out, or `value` or `defaultValue` is not a
 * string.
 *
 * @example
 * <Command items={groups} className='w-48 border border-border'>
 *   <CommandInput placeholder='Symbol' />
 *   <CommandEmpty>No such symbol</CommandEmpty>
 *   <CommandList>
 *     {(group: SymbolGroup) => (
 *       <CommandGroup key={group.label} items={group.items}>
 *         <CommandGroupLabel>{group.label}</CommandGroupLabel>
 *         <CommandCollection>
 *           {(symbol: string) => (
 *             <CommandItem key={symbol} value={symbol} onClick={() => { open(symbol); }}>
 *               {symbol}
 *             </CommandItem>
 *           )}
 *         </CommandCollection>
 *       </CommandGroup>
 *     )}
 *   </CommandList>
 * </Command>
 */
export function Command<TGroup extends { readonly items: readonly unknown[] }>(
  props: CommandGroupedProps<TGroup>,
): ReactNode;

/**
 * A searchable list of commands, Base UI's autocomplete shown in place: its
 * `CommandList` renders the items that match what is typed in its
 * `CommandInput`. The first item that matches is highlighted, and the arrow
 * keys move the highlight. A click on an item, or Enter while it is
 * highlighted, runs its `onClick`, and leaves the typed text as it is.
 *
 * @template TItem The type of an item.
 * @param props The command's props, with the items in `items`.
 * @returns The command.
 * @throws {Error} When `items` is not an array or holds both groups and other
 * entries, an item is neither a string nor an object with a string `label`
 * while `itemToStringValue` is left out, or `value` or `defaultValue` is not a
 * string.
 *
 * @example
 * <Command items={symbols} className='w-48 border border-border'>
 *   <CommandInput placeholder='Symbol' />
 *   <CommandEmpty>No such symbol</CommandEmpty>
 *   <CommandList>
 *     {(symbol: string) => (
 *       <CommandItem key={symbol} value={symbol} onClick={() => { open(symbol); }}>
 *         {symbol}
 *       </CommandItem>
 *     )}
 *   </CommandList>
 * </Command>
 */
export function Command<TItem>(props: CommandProps<TItem>): ReactNode;

export function Command({
  items,
  value,
  defaultValue,
  onValueChange,
  filter,
  itemToStringValue,
  locale,
  className,
  children,
  ...props
}: CommandProps<unknown>): ReactNode {
  const [ownValue, setOwnValue] = useState(checkCommandText(defaultValue, 'defaultValue') ?? '');
  const query = checkCommandText(value, 'value') ?? ownValue;
  const { contains } = Autocomplete.useFilter({ locale });
  // Checked when they change, so that an item without a text throws at once,
  // not at the first typed letter.
  const checkedItems = useMemo(() => {
    const list = checkCommandItems(items);
    if (itemToStringValue === undefined) {
      checkCommandItemTexts(list);
    }
    return list;
  }, [items, itemToStringValue]);
  // The command finds the items that match itself, through the filter that
  // Base UI documents for that, so that the groups shown, and the lines
  // between them, follow a list it knows.
  const filteredItems = useMemo(() => {
    const textOf = itemToStringValue ?? commandItemText;
    return filterCommandItems(checkedItems, query, (item, trimmedQuery) => {
      if (filter === undefined) {
        return contains(textOf(item), trimmedQuery);
      }
      return filter(item, trimmedQuery, textOf);
    });
  }, [checkedItems, query, filter, itemToStringValue, contains]);
  return (
    <Autocomplete.Root
      {...props}
      items={items}
      filteredItems={filteredItems}
      value={query}
      itemToStringValue={itemToStringValue}
      inline
      open
      autoHighlight='always'
      keepHighlight
      onValueChange={(next, eventDetails) => {
        // A pick runs its item and leaves the typed text as it is. Base UI's
        // autocomplete may write a picked item into its input, and its docs
        // don't say whether it does in its inline mode, so the command keeps
        // its text and cancels that change, as Base UI documents for its
        // change events.
        if (eventDetails.reason === 'item-press') {
          eventDetails.cancel();
          return;
        }
        onValueChange?.(next, eventDetails);
        // The caller may cancel the change, which then keeps the text, as Base
        // UI documents for an uncontrolled autocomplete.
        if (!eventDetails.isCanceled) {
          setOwnValue(next);
        }
      }}
    >
      <div
        data-slot='command'
        className={cn(
          'flex size-full flex-col overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground',
          className,
        )}
      >
        {children}
      </div>
    </Autocomplete.Root>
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
 *   <Command items={pages}>
 *     <CommandInput placeholder='Go to' />
 *     <CommandList>
 *       {(page: Page) => (
 *         <CommandItem key={page.value} value={page} onClick={() => { go(page); }}>
 *           {page.label}
 *         </CommandItem>
 *       )}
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
 * @param props The props of Base UI's autocomplete input, such as
 * `placeholder`.
 * @returns The field.
 *
 * @example
 * <CommandInput placeholder='Symbol' />
 */
export function CommandInput({
  className,
  ...props
}: StyledProps<Autocomplete.Input.Props>): ReactNode {
  return (
    <div data-slot='command-input-wrapper' className='p-1 pb-0'>
      <Autocomplete.InputGroup
        data-slot='input-group'
        className='group/input-group relative flex h-7 w-full min-w-0 items-center rounded-md border border-input bg-input/20 transition-colors outline-none has-[[data-slot=command-input]:focus-visible]:border-ring has-[[data-slot=command-input]:focus-visible]:ring-2 has-[[data-slot=command-input]:focus-visible]:ring-ring/30 has-[[data-slot=command-input][aria-invalid=true]]:border-destructive has-[[data-slot=command-input][aria-invalid=true]]:ring-2 has-[[data-slot=command-input][aria-invalid=true]]:ring-destructive/20 dark:bg-input/30 dark:has-[[data-slot=command-input][aria-invalid=true]]:ring-destructive/40'
      >
        <Autocomplete.Input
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
      </Autocomplete.InputGroup>
    </div>
  );
}

/**
 * The list of a `Command`'s items, which scrolls once it is taller than 18 rem.
 * Its child is a function that renders an item, or a group with a
 * `CommandGroup`, from the items that match the search.
 *
 * @param props The props of Base UI's autocomplete list.
 * @returns The list.
 *
 * @example
 * <CommandList>
 *   {(symbol: string) => (
 *     <CommandItem key={symbol} value={symbol}>
 *       {symbol}
 *     </CommandItem>
 *   )}
 * </CommandList>
 */
export function CommandList({
  className,
  ...props
}: StyledProps<Autocomplete.List.Props>): ReactNode {
  return (
    <Autocomplete.List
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
 * What a `Command` shows while none of its items matches the search. It stays
 * in the page, empty while items match, so that assistive technology reads its
 * text out when it shows.
 *
 * @param props The props of Base UI's autocomplete empty.
 * @returns The box of the text.
 *
 * @example
 * <CommandEmpty>No such symbol</CommandEmpty>
 */
export function CommandEmpty({
  className,
  ...props
}: StyledProps<Autocomplete.Empty.Props>): ReactNode {
  return (
    <Autocomplete.Empty
      data-slot='command-empty'
      className={cn('py-3 text-center text-xs/relaxed empty:py-0', className)}
      {...props}
    />
  );
}

/**
 * A group of a `CommandList`'s items, the group's `items`, which its
 * `CommandCollection` renders under its `CommandGroupLabel`.
 *
 * @param props The props of Base UI's autocomplete group, such as `items`.
 * @returns The group.
 *
 * @example
 * <CommandGroup items={group.items}>
 *   <CommandGroupLabel>{group.label}</CommandGroupLabel>
 *   <CommandCollection>
 *     {(symbol: string) => (
 *       <CommandItem key={symbol} value={symbol}>
 *         {symbol}
 *       </CommandItem>
 *     )}
 *   </CommandCollection>
 * </CommandGroup>
 */
export function CommandGroup({
  className,
  ...props
}: StyledProps<Autocomplete.Group.Props>): ReactNode {
  return (
    <Autocomplete.Group
      data-slot='command-group'
      className={cn('overflow-hidden p-1 text-foreground', className)}
      {...props}
    />
  );
}

/**
 * The muted label of a `CommandGroup`, over its items, which also names the
 * group for assistive technology.
 *
 * @param props The props of Base UI's autocomplete group label.
 * @returns The label.
 *
 * @example
 * <CommandGroupLabel>Stocks</CommandGroupLabel>
 */
export function CommandGroupLabel({
  className,
  ...props
}: StyledProps<Autocomplete.GroupLabel.Props>): ReactNode {
  return (
    <Autocomplete.GroupLabel
      data-slot='command-group-label'
      className={cn('px-2 py-1 text-xs font-medium text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * The items of a `CommandGroup` that match the search, each rendered by its
 * child, a function. It renders no element of its own.
 *
 * @param props The props of Base UI's autocomplete collection: its child.
 * @returns The items.
 *
 * @example
 * <CommandCollection>
 *   {(symbol: string) => (
 *     <CommandItem key={symbol} value={symbol}>
 *       {symbol}
 *     </CommandItem>
 *   )}
 * </CommandCollection>
 */
export function CommandCollection(props: Autocomplete.Collection.Props): ReactNode {
  return <Autocomplete.Collection {...props} />;
}

/**
 * A line between the groups or items of a `CommandList`.
 *
 * @param props The props of Base UI's autocomplete separator.
 * @returns The line.
 *
 * @example
 * <CommandSeparator />
 */
export function CommandSeparator({
  className,
  ...props
}: StyledProps<Autocomplete.Separator.Props>): ReactNode {
  return (
    <Autocomplete.Separator
      data-slot='command-separator'
      className={cn('-mx-1 my-1 h-px bg-border/50', className)}
      {...props}
    />
  );
}

/**
 * An item of a `CommandList`, on the muted background while highlighted. A
 * click on it, or Enter while it is highlighted, runs its `onClick`. A check
 * mark at its end shows while `data-checked` is `true`, unless it has a
 * `CommandShortcut`.
 *
 * @param props The props of Base UI's autocomplete item, such as `value`,
 * the item it shows, `onClick` and `disabled`.
 * @returns The item.
 *
 * @example
 * <CommandItem
 *   value={symbol}
 *   onClick={() => { open(symbol); }}
 *   data-checked={current === symbol}
 * >
 *   {symbol}
 * </CommandItem>
 */
export function CommandItem({
  className,
  children,
  ...props
}: StyledProps<Autocomplete.Item.Props>): ReactNode {
  return (
    <Autocomplete.Item
      data-slot='command-item'
      className={cn(
        "group/command-item relative flex min-h-7 cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none in-data-[slot=dialog-content]:rounded-md data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted data-highlighted:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 data-highlighted:*:[svg]:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      <Check className='ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100' />
    </Autocomplete.Item>
  );
}

/**
 * The keys of a `CommandItem`'s shortcut, at its end.
 *
 * @param props The `<span>`'s props.
 * @returns The shortcut.
 *
 * @example
 * <CommandItem value='settings'>
 *   Settings
 *   <CommandShortcut>⌘S</CommandShortcut>
 * </CommandItem>
 */
export function CommandShortcut({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='command-shortcut'
      className={cn(
        'ml-auto text-[0.625rem] tracking-widest text-muted-foreground group-data-highlighted/command-item:text-foreground',
        className,
      )}
      {...props}
    />
  );
}
