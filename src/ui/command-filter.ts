import { formatValue } from '@mrzli-jslib/inspect';

// Which of a command's items match what is typed (command.tsx), and the checks
// of the props that decide it. The command gives the list to Base UI's
// autocomplete as its filtered items, so the groups it shows, and the lines
// between them, follow this list.

/** Whether an item matches the typed text, which has no spaces at its ends. */
export type CommandItemMatch = (item: unknown, query: string) => boolean;

/** A group of a command's items, which holds them in `items`. */
interface CommandItemGroup {
  readonly items: readonly unknown[];
}

const COMMAND_ITEM_LIST_KINDS = ['flat', 'grouped'] as const;
type CommandItemListKind = (typeof COMMAND_ITEM_LIST_KINDS)[number];

/** A command's checked `items`, with what kind of list they are. */
interface CommandItemListBase {
  readonly kind: CommandItemListKind;
}

/** A command's `items` that are a flat list of items. */
export interface CommandItemListFlat extends CommandItemListBase {
  readonly kind: 'flat';
  readonly items: readonly unknown[];
}

/** A command's `items` that are groups, each with its items in `items`. */
export interface CommandItemListGrouped extends CommandItemListBase {
  readonly kind: 'grouped';
  readonly groups: readonly CommandItemGroup[];
}

/** A command's checked `items`: a flat list, or a list of groups. */
export type CommandItemList = CommandItemListFlat | CommandItemListGrouped;

/**
 * The items of a command that match the typed text, in their order: each item
 * that `matches` accepts, or, for groups, each group with the items of it that
 * match, without the groups where none do. While the text is empty or only
 * spaces, every item matches, and `matches` is not called.
 *
 * @param list The command's items, checked by `checkCommandItems`.
 * @param query The typed text.
 * @param matches Whether an item matches the typed text, without spaces at its
 * ends.
 * @returns The items that match, or a copy of each group that keeps any, with
 * only those.
 */
export function filterCommandItems(
  list: CommandItemList,
  query: string,
  matches: CommandItemMatch,
): readonly unknown[] {
  const trimmed = query.trim();
  function keeps(item: unknown): boolean {
    return trimmed === '' || matches(item, trimmed);
  }
  if (list.kind === 'grouped') {
    return list.groups.flatMap((group) => {
      const kept = group.items.filter(keeps);
      return kept.length > 0 ? [{ ...group, items: kept }] : [];
    });
  }
  return list.items.filter(keeps);
}

/**
 * Checks a command's `items`: an array of items, or of groups that each hold
 * their items in `items`, not of both. An empty array is a flat list.
 *
 * @param items The command's `items`.
 * @returns The items, with what kind of list they are.
 * @throws {Error} When `items` is not an array, or holds both groups and
 * other entries.
 */
export function checkCommandItems(items: unknown): CommandItemList {
  if (!Array.isArray(items)) {
    throw new Error(`'items' must be an array, got ${formatValue(items)}`);
  }
  const list: readonly unknown[] = items;
  const groups = list.filter(isGroup);
  if (groups.length === 0) {
    return { kind: 'flat', items: list };
  }
  if (groups.length === list.length) {
    return { kind: 'grouped', groups };
  }
  throw new Error(
    `'items' must be all items or all groups with an 'items' array, got ${formatValue(list)}`,
  );
}

/**
 * Checks that each item of a command has a text of its own, as
 * `commandItemText` gives it, for a command without `itemToStringValue`.
 *
 * @param list The command's items, checked by `checkCommandItems`.
 * @throws {Error} When an item is neither a string nor an object with a
 * string `label`.
 */
export function checkCommandItemTexts(list: CommandItemList): void {
  const items = list.kind === 'grouped' ? list.groups.flatMap((group) => group.items) : list.items;
  for (const item of items) {
    commandItemText(item);
  }
}

/**
 * Checks a command's typed text, its `value` or `defaultValue`.
 *
 * @param text The text, or `undefined` when left out.
 * @param name The prop's name, for the error message.
 * @returns The text.
 * @throws {Error} When `text` is neither a string nor `undefined`.
 */
export function checkCommandText(text: unknown, name: string): string | undefined {
  if (text !== undefined && typeof text !== 'string') {
    throw new Error(`'${name}' must be a string, got ${formatValue(text)}`);
  }
  return text;
}

/**
 * The text of a command's item that the typed text is matched against, when
 * the command has no `itemToStringValue`: the item itself when it is a string,
 * or its `label` when it is an object with a string `label`, such as
 * `{ value, label }`.
 *
 * @param item The item.
 * @returns Its text.
 * @throws {Error} When the item is neither a string nor an object with a
 * string `label`.
 */
export function commandItemText(item: unknown): string {
  if (typeof item === 'string') {
    return item;
  }
  if (typeof item === 'object' && item !== null && 'label' in item) {
    const { label } = item;
    if (typeof label === 'string') {
      return label;
    }
  }
  throw new Error(
    `'items' must be strings or objects with a string 'label' when 'itemToStringValue' is left out, got ${formatValue(item)}`,
  );
}

function isGroup(entry: unknown): entry is CommandItemGroup {
  return (
    typeof entry === 'object' && entry !== null && 'items' in entry && Array.isArray(entry.items)
  );
}
