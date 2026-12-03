import { formatValue } from '@mrzli-jslib/inspect';

// Which of a command's items match what is typed (command.tsx). The command
// gives the list to Base UI's autocomplete as its filtered items, so the
// groups it shows, and the lines between them, follow this list.

/** Whether an item matches the typed text, which has no spaces at its ends. */
export type CommandItemMatch = (item: unknown, query: string) => boolean;

/** A group of a command's items, which holds them in `items`. */
interface CommandItemGroup {
  readonly items: readonly unknown[];
}

/**
 * The items of a command that match the typed text, in their order: each item
 * that `matches` accepts, or, when `items` holds groups, each group with the
 * items of it that match, without the groups where none do. Every item
 * matches while the text is empty or only spaces.
 *
 * @param items The command's items: a flat list, or groups that each hold
 * their items in `items`.
 * @param query The typed text.
 * @param matches Whether an item matches the typed text, without spaces at its
 * ends.
 * @returns The items that match, or a copy of each group that keeps any, with
 * only those.
 * @throws {Error} When `items` is not an array.
 */
export function filterCommandItems(
  items: readonly unknown[],
  query: string,
  matches: CommandItemMatch,
): readonly unknown[] {
  // Checked as unknown, because Array.isArray would narrow the list's own type.
  const unchecked: unknown = items;
  if (!Array.isArray(unchecked)) {
    throw new Error(`'items' must be an array, got ${formatValue(unchecked)}`);
  }
  const trimmed = query.trim();
  function keeps(item: unknown): boolean {
    return trimmed === '' || matches(item, trimmed);
  }
  if (isGroupList(items)) {
    return items.flatMap((group) => {
      const kept = group.items.filter(keeps);
      return kept.length > 0 ? [{ ...group, items: kept }] : [];
    });
  }
  return items.filter(keeps);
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

function isGroupList(items: readonly unknown[]): items is readonly CommandItemGroup[] {
  return items.length > 0 && items.every(isGroup);
}

function isGroup(entry: unknown): entry is CommandItemGroup {
  return (
    typeof entry === 'object' && entry !== null && 'items' in entry && Array.isArray(entry.items)
  );
}
