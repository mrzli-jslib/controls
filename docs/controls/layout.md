# Layout and containers

Dividers, panels, scrolling areas, cards, and the other controls that arrange content. Back to the [README](../../README.md).

## `Separator`

![Separator](images/separator.png)

Base UI's separator, a line 1 px thick in the border color: horizontal and as
wide as its box, or, with `orientation='vertical'`, as tall as its row.

```tsx
<div className='flex h-4 items-center gap-2'>
  Chart
  <Separator orientation='vertical' />
  Table
</div>
```

## `AspectRatio`

![AspectRatio](images/aspect-ratio.png)

A positioned box that keeps the ratio of its width to its height, `ratio`, so
that a child can fill it with `absolute inset-0`. It throws for a `ratio` that
is not a positive, finite number. Its props are `AspectRatioProps`.

```tsx
<AspectRatio ratio={16 / 9} className='w-64'>
  <img src={cover} alt='' className='absolute inset-0 size-full object-cover' />
</AspectRatio>
```

## `ScrollArea`

![ScrollArea](images/scroll-area.png)

Base UI's scroll area: a box whose content scrolls when it is larger than the
box, with scrollbars of its own, 8 px wide, which look the same in every
browser. A scrollbar is there only while the content overflows in its
direction. Give the box a size through `className`. The viewport takes the
keyboard focus, which a ring shows, so the keyboard can scroll it.

```tsx
<ScrollArea className='h-48 w-64 border border-border'>
  <ul className='p-2'>
    <li>Apple</li>
    <li>Cherry</li>
  </ul>
</ScrollArea>
```

## Resizable: `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle`

![Resizable](images/resizable.png)

Panels whose sizes the user changes by dragging the handles between them, or
with the arrow keys on a handle, built on `react-resizable-panels`. A
`ResizablePanelGroup` puts its panels side by side, or above each other with
`orientation='vertical'`, and fills the box it is in, so the caller sizes that
box: `react-resizable-panels` sets the group's size inline, which a class
can't change. A panel's sizes, such as `defaultSize`, `minSize` and
`maxSize`, are pixels as numbers and percentages of the group as strings,
such as `'30%'`, and its `className` goes to the element inside it that holds
its children. A `ResizableHandle` is a 1 px line, with a grip in its middle
with `withHandle` (its props are `ResizableHandleProps`).

```tsx
<div className='h-48 border border-border'>
  <ResizablePanelGroup>
    <ResizablePanel defaultSize='30%' minSize='20%'>
      Folders
    </ResizablePanel>
    <ResizableHandle withHandle />
    <ResizablePanel>Files</ResizablePanel>
  </ResizablePanelGroup>
</div>
```

## Collapsible: `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`

![Collapsible](images/collapsible.png)

Base UI's collapsible: content that its trigger shows and hides. It is open
while `open` says so, or, without `open`, from a click on the trigger until
the next. `CollapsibleContent` leaves the page while it is hidden, unless it
has `keepMounted`, or `hiddenUntilFound`, with which the browser's search in
the page finds it and opens it. Like shadcn's, its parts add no classes of
their own.

```tsx
<Collapsible>
  <CollapsibleTrigger render={<Button variant='ghost' />}>Details</CollapsibleTrigger>
  <CollapsibleContent>Picked on 2024-02-14.</CollapsibleContent>
</Collapsible>
```

## Accordion: `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`

![Accordion](images/accordion.png)

Base UI's accordion: a column of items in a box with a border, each a trigger
that shows and hides its content, with a chevron that points down while the
content is hidden. One item is open at a time, unless `multiple` is `true`.
Its `value`, `defaultValue` and `onValueChange` hold the list of the open
items' `value`s, and `Accordion` is generic in their type. The content grows
to its height as it opens, and its `className` styles the box inside it that
holds the content.

```tsx
<Accordion defaultValue={['fees']}>
  <AccordionItem value='fees'>
    <AccordionTrigger>What are the fees?</AccordionTrigger>
    <AccordionContent>None for a day pass.</AccordionContent>
  </AccordionItem>
  <AccordionItem value='hours'>
    <AccordionTrigger>When is it open?</AccordionTrigger>
    <AccordionContent>From 9:30 to 16:00.</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Card: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`, `CARD_SIZES`

![Card](images/card.png)

A box for related content, on the theme's card color with a thin ring. `size`
is one of `CARD_SIZES` (`'default'` and `'sm'`), which set its padding. Its
props are `CardProps`, and its size's type is `CardSize`.

```tsx
<Card className='w-72'>
  <CardHeader>
    <CardTitle>Favorites</CardTitle>
    <CardDescription>The fruits you like.</CardDescription>
    <CardAction>
      <Button size='xs'>Add</Button>
    </CardAction>
  </CardHeader>
  <CardContent>Apple, Cherry</CardContent>
  <CardFooter>12 fruits</CardFooter>
</Card>
```

## Carousel: `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`, `useCarousel`, `CAROUSEL_ORIENTATIONS`

![Carousel](images/carousel.png)

A carousel built on Embla (`embla-carousel-react`): a row of slides, of which
it shows as many as fit, and which the user swipes or drags, moves with the
buttons, or moves with the arrow keys while the focus is in it, the up and
down ones when it is vertical. A `CarouselItem` is as wide as the carousel
unless a class gives it another size, such as `basis-1/3`, and the slides
stand 8 px apart. `Carousel` takes Embla's options in `opts` and its plugins
in `plugins`, moves up and down with `orientation='vertical'`, and gives
Embla's API to `setApi` (its props are `CarouselProps`, and the types are
`CarouselApi`, `CarouselOptions`, `CarouselPlugin` and
`CarouselOrientation`). `CarouselPrevious` and `CarouselNext` take a
`Button`'s props, stand outside the carousel and are disabled at its ends.
`useCarousel` returns the state and the functions that move the carousel
(`CarouselContextValue`), for controls of the app's own. `Carousel` throws
for an `orientation` that is not one of `CAROUSEL_ORIENTATIONS`.

```tsx
<Carousel opts={{ loop: true }} className='w-48'>
  <CarouselContent>
    <CarouselItem>Monday</CarouselItem>
    <CarouselItem>Tuesday</CarouselItem>
    <CarouselItem>Wednesday</CarouselItem>
  </CarouselContent>
  <CarouselPrevious />
  <CarouselNext />
</Carousel>
```

## Item: `Item`, `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, `ItemActions`, `ItemHeader`, `ItemFooter`, `ItemGroup`, `ItemSeparator`, `ITEM_VARIANTS`, `ITEM_SIZES`, `ITEM_MEDIA_VARIANTS`

![Item](images/item.png)

A row for a piece of content with a media, a title, a description and
actions, such as an entry of a list. Its look is one of `ITEM_VARIANTS`
(`'default'`, `'outline'` and `'muted'`) and its size one of `ITEM_SIZES`
(`'default'`, `'sm'` and `'xs'`). An `ItemMedia` is plain, or an icon or an
image, one of `ITEM_MEDIA_VARIANTS`. An `Item` is a `<div>`, and its `render`
prop renders it as another element, such as a link. An `ItemGroup` is a column
of items with an `ItemSeparator` between them. Its types are `ItemProps`,
`ItemMediaProps`, `ItemVariant`, `ItemSize` and `ItemMediaVariant`.

```tsx
<Item variant='outline' className='w-96'>
  <ItemMedia variant='icon'>
    <File />
  </ItemMedia>
  <ItemContent>
    <ItemTitle>report.pdf</ItemTitle>
    <ItemDescription>Uploaded today.</ItemDescription>
  </ItemContent>
  <ItemActions>
    <Button size='sm'>Open</Button>
  </ItemActions>
</Item>
```

## Empty: `Empty`, `EmptyHeader`, `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`, `EMPTY_MEDIA_VARIANTS`

![Empty](images/empty.png)

The state of a part of the page that has nothing to show yet, such as an
empty list: a centered column with a header, which holds a media, a title and
a description, and the actions under it. Its border is dashed in the theme's
border color, and shows once a `border` class gives it a width. An
`EmptyMedia` is plain or an icon in a muted square, one of
`EMPTY_MEDIA_VARIANTS`. Its types are `EmptyMediaProps` and
`EmptyMediaVariant`.

```tsx
<Empty className='border'>
  <EmptyHeader>
    <EmptyMedia variant='icon'>
      <Inbox />
    </EmptyMedia>
    <EmptyTitle>No messages</EmptyTitle>
    <EmptyDescription>New messages show up here.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button size='sm'>Refresh</Button>
  </EmptyContent>
</Empty>
```

## `FadingScroll`

![FadingScroll](images/fading-scroll.png)

A box that scrolls its content up and down, its top and bottom edges fading
out while more of the content is past them. Its props are `FadingScrollProps`.

```tsx
<FadingScroll className='min-h-0 flex-1'>
  {items.map((item) => (
    <div key={item.id}>{item.name}</div>
  ))}
</FadingScroll>
```
