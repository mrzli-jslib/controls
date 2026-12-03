import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's accordion (base-mira), fetched 2026-12-04: compact,
// with less space beside a trigger's text and below a panel's, and borders in
// the theme's color. The trigger has the button's focus ring, which shadcn's
// lacks, drawn inside its border, since the accordion clips what stands
// outside its box. It dims through data-disabled:, where shadcn's matches
// aria-disabled, and swaps its chevrons through data-panel-open, where
// shadcn's matches aria-expanded, as Base UI documents those attributes. The
// panel opens and closes by animating its height to and from
// --accordion-panel-height, as Base UI documents, where shadcn's uses
// tw-animate-css's accordion animations, which read the height from other
// libraries' variables, and puts Base UI's classes on the inner element, which
// lacks the data attributes they match. The corners follow the theme's radius.

/**
 * An accordion, Base UI's: a column of `AccordionItem`s, each a header whose
 * trigger shows and hides its content, in a box with a border. One item is
 * open at a time, unless `multiple` is `true`.
 *
 * @template TValue The type of the items' values.
 * @param props The props of Base UI's accordion root, such as `value`,
 * `defaultValue` and `onValueChange`, whose value is the list of the open
 * items' values, and `multiple`.
 * @returns The accordion.
 *
 * @example
 * <Accordion defaultValue={['fees']}>
 *   <AccordionItem value='fees'>
 *     <AccordionTrigger>What are the fees?</AccordionTrigger>
 *     <AccordionContent>None for a limit order.</AccordionContent>
 *   </AccordionItem>
 *   <AccordionItem value='hours'>
 *     <AccordionTrigger>When does it trade?</AccordionTrigger>
 *     <AccordionContent>From 9:30 to 16:00.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 */
export function Accordion<TValue>({
  className,
  ...props
}: StyledProps<AccordionPrimitive.Root.Props<TValue>>): ReactNode {
  return (
    <AccordionPrimitive.Root
      data-slot='accordion'
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-md border border-border',
        className,
      )}
      {...props}
    />
  );
}

/**
 * An item of an `Accordion`: an `AccordionTrigger` and its `AccordionContent`,
 * with a border below it, unless it is the last, and a muted background while
 * it is open.
 *
 * @param props The props of Base UI's accordion item, such as `value`, which
 * the accordion's value holds while the item is open, and `disabled`.
 * @returns The item.
 *
 * @example
 * <AccordionItem value='fees'>
 *   <AccordionTrigger>What are the fees?</AccordionTrigger>
 *   <AccordionContent>None for a limit order.</AccordionContent>
 * </AccordionItem>
 */
export function AccordionItem({
  className,
  ...props
}: StyledProps<AccordionPrimitive.Item.Props>): ReactNode {
  return (
    <AccordionPrimitive.Item
      data-slot='accordion-item'
      className={cn('border-border not-last:border-b data-open:bg-muted/50', className)}
      {...props}
    />
  );
}

/**
 * The button that shows and hides its item's content, in the item's header,
 * with a chevron at its end that points down while the content is hidden and
 * up while it is shown.
 *
 * @param props The props of Base UI's accordion trigger.
 * @returns The header with the trigger.
 *
 * @example
 * <AccordionTrigger>What are the fees?</AccordionTrigger>
 */
export function AccordionTrigger({
  className,
  children,
  ...props
}: StyledProps<AccordionPrimitive.Trigger.Props>): ReactNode {
  return (
    <AccordionPrimitive.Header className='flex'>
      <AccordionPrimitive.Trigger
        data-slot='accordion-trigger'
        className={cn(
          'group/accordion-trigger relative flex flex-1 items-start justify-between gap-2 border border-transparent p-2 text-left text-xs/relaxed font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-inset data-disabled:pointer-events-none data-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground',
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown
          data-slot='accordion-trigger-icon'
          className='pointer-events-none shrink-0 group-data-panel-open/accordion-trigger:hidden'
        />
        <ChevronUp
          data-slot='accordion-trigger-icon'
          className='pointer-events-none hidden shrink-0 group-data-panel-open/accordion-trigger:inline'
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

/**
 * The content of an accordion item, Base UI's accordion panel, shown while
 * the item is open, which grows to its height as it opens and shrinks as it
 * closes. Its `className` styles the box inside the panel that holds the
 * content.
 *
 * @param props The props of Base UI's accordion panel, such as `keepMounted`
 * and `hiddenUntilFound`.
 * @returns The panel.
 *
 * @example
 * <AccordionContent>None for a limit order.</AccordionContent>
 */
export function AccordionContent({
  className,
  children,
  ...props
}: StyledProps<AccordionPrimitive.Panel.Props>): ReactNode {
  return (
    <AccordionPrimitive.Panel
      data-slot='accordion-content'
      className='h-(--accordion-panel-height) overflow-hidden px-2 text-xs/relaxed transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0'
      {...props}
    >
      <div
        className={cn(
          'pt-0 pb-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-2',
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}
