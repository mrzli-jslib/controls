import { Collapsible as CollapsiblePrimitive } from '@base-ui/react/collapsible';
import type { ReactNode } from 'react';

// Adapted from shadcn's collapsible (base-mira), fetched 2026-12-04. Like
// shadcn's, it adds no classes of its own, so its parts take Base UI's props
// as they are, a function of the part's state in className too.

/**
 * A collapsible, Base UI's: a `CollapsibleContent` that its
 * `CollapsibleTrigger` shows and hides. It is open while `open` says so, or,
 * without `open`, from a click on its trigger until the next.
 *
 * @param props The props of Base UI's collapsible root, such as `open`,
 * `defaultOpen`, `onOpenChange` and `disabled`.
 * @returns The collapsible, a `<div>`.
 *
 * @example
 * <Collapsible>
 *   <CollapsibleTrigger render={<Button variant='ghost' />}>Details</CollapsibleTrigger>
 *   <CollapsibleContent>Bought at 182.40 on 2024-02-14.</CollapsibleContent>
 * </Collapsible>
 */
export function Collapsible(props: CollapsiblePrimitive.Root.Props): ReactNode {
  return <CollapsiblePrimitive.Root data-slot='collapsible' {...props} />;
}

/**
 * The button that shows and hides its collapsible's content. Its `render`
 * prop renders it as another element, such as a `Button`.
 *
 * @param props The props of Base UI's collapsible trigger.
 * @returns The trigger.
 *
 * @example
 * <CollapsibleTrigger render={<Button variant='ghost' />}>Details</CollapsibleTrigger>
 */
export function CollapsibleTrigger(props: CollapsiblePrimitive.Trigger.Props): ReactNode {
  return <CollapsiblePrimitive.Trigger data-slot='collapsible-trigger' {...props} />;
}

/**
 * The content that a collapsible shows while it is open, Base UI's collapsible
 * panel. With `hiddenUntilFound`, the browser's search in the page finds it
 * while it is closed, and opens it.
 *
 * @param props The props of Base UI's collapsible panel, such as
 * `keepMounted` and `hiddenUntilFound`.
 * @returns The content.
 *
 * @example
 * <CollapsibleContent>Bought at 182.40 on 2024-02-14.</CollapsibleContent>
 */
export function CollapsibleContent(props: CollapsiblePrimitive.Panel.Props): ReactNode {
  return <CollapsiblePrimitive.Panel data-slot='collapsible-content' {...props} />;
}
