import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's hover card (base-mira), fetched 2026-12-04: compact,
// with the popover's padding of 8 px. The corners follow the theme's radius.

/**
 * A hover card, Base UI's preview card, which shows its `HoverCardContent`
 * beside its trigger, a link, while the pointer rests on the link or the link
 * has the focus, such as a preview of the page the link goes to. The card is
 * only a visual preview, which keyboard and screen reader users don't reach,
 * so the link's page holds what it shows, as Base UI's guidelines say.
 *
 * @param props The props of Base UI's preview card root, such as `open`,
 * `defaultOpen` and `onOpenChange`.
 * @returns The hover card.
 *
 * @example
 * <HoverCard>
 *   <HoverCardTrigger href='/fruits/Apple'>Apple</HoverCardTrigger>
 *   <HoverCardContent>A round fruit that grows on trees.</HoverCardContent>
 * </HoverCard>
 */
export function HoverCard(props: PreviewCardPrimitive.Root.Props): ReactNode {
  return <PreviewCardPrimitive.Root data-slot='hover-card' {...props} />;
}

/**
 * The link that opens its `HoverCard` while the pointer rests on it or it has
 * the focus. The card opens `delay` after the pointer comes (600 ms when left
 * out), and closes `closeDelay` after it leaves (300 ms when left out). Its
 * `render` prop renders it as another element.
 *
 * @param props The props of Base UI's preview card trigger, such as `href`,
 * `delay` and `closeDelay`.
 * @returns The link.
 *
 * @example
 * <HoverCardTrigger href='/fruits/Apple' delay={300}>Apple</HoverCardTrigger>
 */
export function HoverCardTrigger(props: PreviewCardPrimitive.Trigger.Props): ReactNode {
  return <PreviewCardPrimitive.Trigger data-slot='hover-card-trigger' {...props} />;
}

/**
 * The props of `HoverCardContent`: Base UI's preview card popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: HoverCardContentProps = { side: 'right', align: 'start' };
 */
export interface HoverCardContentProps
  extends
    StyledProps<PreviewCardPrimitive.Popup.Props>,
    Pick<PreviewCardPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {}

/**
 * The box of an open `HoverCard`, 288 px wide, beside its trigger, below it
 * and centered unless `side` and `align` say otherwise, 4 px away.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <HoverCardContent side='right' className='w-56'>
 *   A round fruit that grows on trees.
 * </HoverCardContent>
 */
export function HoverCardContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'center',
  alignOffset = 4,
  ...props
}: HoverCardContentProps): ReactNode {
  return (
    <PreviewCardPrimitive.Portal data-slot='hover-card-portal'>
      <PreviewCardPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className='isolate z-50'
      >
        <PreviewCardPrimitive.Popup
          data-slot='hover-card-content'
          className={cn(
            'z-50 w-72 origin-(--transform-origin) rounded-lg bg-popover p-2 text-xs/relaxed text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
            className,
          )}
          {...props}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
}
