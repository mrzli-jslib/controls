import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { formatValue } from '@mrzli-jslib/inspect';
import { Check, ChevronDown, X } from 'lucide-react';
import {
  createContext,
  type FocusEvent,
  Fragment,
  type ReactNode,
  type RefCallback,
  type RefObject,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { cn } from '../cn';
import { Button } from './button';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './input-group';
import { mergeRefs } from './merge-refs';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's combobox (base-mira), fetched 2026-12-03. Its field is
// Base UI's input group rendered as the library's InputGroup, with its parts in
// place of the registry's, and the buttons in it named for assistive
// technology. The group label is ComboboxGroupLabel, as the command's is, with
// less padding than shadcn's. The popup's empty text stays in the page while
// items match, empty and without padding, as Base UI asks. The popup is as
// wide as its anchor, where shadcn's is 28 px wider, the list's scroll bar is
// shown, the item's highlight uses the theme's accent colors, and a chip's
// corners follow the theme's radius.
// shadcn's useComboboxAnchor is left out: the box of a chips field, as of any
// field, reaches the popup through a context. ComboboxChipList is the
// library's own.

// Sets the box of a combobox's field, which its popup stands against.
type SetFieldBox = (element: HTMLElement | undefined) => void;

// How a field sets its box: Combobox's setter, or none outside a Combobox and
// in its popup, so that a field in the popup leaves the popup against the
// trigger.
const SetFieldBoxContext = createContext<SetFieldBox | undefined>(undefined);

// The box of a combobox's field, which ComboboxContent stands against.
const FieldBoxContext = createContext<HTMLElement | undefined>(undefined);

// Whether the focus is in the box of a combobox's ComboboxChips or in the
// combobox's popup, which ComboboxChipList shows every chip for while it is,
// and how the box and the popup report the focus.
interface FieldFocus {
  readonly focused: boolean;
  // The handlers of the box's and the popup's focus events.
  readonly onFocus: () => void;
  readonly onBlur: (event: FocusEvent) => void;
  // The callback ref of the popup.
  readonly popupRef: RefCallback<HTMLElement>;
}

// The FieldFocus of a Combobox, or none outside one.
const FieldFocusContext = createContext<FieldFocus | undefined>(undefined);

// The combobox's itemToStringValue, which ComboboxChipList keys a picked
// object by, or none when the combobox has none.
const ItemToStringValueContext = createContext<((value: object) => string) | undefined>(undefined);

// The ref of a ComboboxChips that ComboboxChipsInput gives its input to, so
// that a press elsewhere in the box focuses the input.
const ChipsInputRefContext = createContext<RefObject<HTMLInputElement | null> | undefined>(
  undefined,
);

/**
 * A combobox, Base UI's: a field whose typed text filters a popup list of
 * items to pick from. It renders no element of its own. It takes the items as
 * data, in `items`, a flat list or groups, and its `ComboboxList` renders those
 * that match the typed text. The picked item is its `value`, or, with
 * `multiple`, its values, and the typed text is its `inputValue`, each kept by
 * the combobox unless the caller keeps it, with `onValueChange` and
 * `onInputValueChange`. `disabled` disables the whole field, with its buttons,
 * so that no press opens the popup.
 *
 * While the typed text is still the picked item's label, such as when the
 * popup opens on a picked item, every item shows. Otherwise an item shows when
 * its label contains the typed text, as the `contains` of Base UI's
 * `Combobox.useFilter()` compares them in `locale`, unless `filter` gives a
 * rule of its own.
 *
 * @template TValue The type of a picked value.
 * @template TMultiple Whether several items can be picked.
 * @template TItem The type of an item, the value's unless `items` is a
 * collection of Base UI's `Combobox.createItems()`.
 * @param props The props of Base UI's combobox root, such as `items`, `value`,
 * `onValueChange`, `inputValue`, `onInputValueChange`, `filter`,
 * `autoHighlight` and `multiple`.
 * @returns The combobox.
 *
 * @example
 * <Combobox items={frameworks} value={framework} onValueChange={setFramework}>
 *   <ComboboxInput placeholder='Pick a framework' />
 *   <ComboboxContent>
 *     <ComboboxEmpty>No framework found.</ComboboxEmpty>
 *     <ComboboxList>
 *       {(item: string) => (
 *         <ComboboxItem key={item} value={item}>
 *           {item}
 *         </ComboboxItem>
 *       )}
 *     </ComboboxList>
 *   </ComboboxContent>
 * </Combobox>
 */
export function Combobox<TValue, TMultiple extends boolean | undefined = false, TItem = TValue>({
  onValueChange,
  filter,
  ...props
}: ComboboxPrimitive.Root.Props<TValue, TMultiple, TItem>): ReactNode {
  // The picked value of a combobox that keeps it itself, which the default
  // filter needs, as the caller's value is for one that the caller keeps.
  const [ownValue, setOwnValue] = useState(props.defaultValue);
  const picked = props.value === undefined ? ownValue : props.value;
  // Base UI documents the filter's value as keeping every item visible while
  // the typed text still matches the picked item.
  const { contains } = ComboboxPrimitive.useFilter({
    value: picked,
    multiple: props.multiple,
    locale: props.locale,
  });
  // The box of the field, which ComboboxInput sets and ComboboxContent gives
  // Base UI's positioner as its anchor, as Base UI documents, so that the
  // popup stands against the whole field.
  const [fieldBox, setFieldBox] = useState<HTMLElement | undefined>(undefined);
  const fieldFocus = useFieldFocus(fieldBox);
  const { itemToStringValue } = props;
  const objectToStringValue = useMemo(
    () =>
      itemToStringValue === undefined
        ? undefined
        : (value: object): string =>
            // A picked object is one of the combobox's values, which Base UI
            // hands its Value's child untyped.
            // oxlint-disable-next-line typescript/no-unsafe-type-assertion
            itemToStringValue(value as TValue),
    [itemToStringValue],
  );
  return (
    <SetFieldBoxContext value={setFieldBox}>
      <FieldBoxContext value={fieldBox}>
        <FieldFocusContext value={fieldFocus}>
          <ItemToStringValueContext value={objectToStringValue}>
            <ComboboxPrimitive.Root
              {...props}
              filter={filter === undefined ? contains : filter}
              onValueChange={(next, eventDetails) => {
                onValueChange?.(next, eventDetails);
                // A change that the caller cancels leaves the value as it is, as Base
                // UI documents for its change events.
                if (!eventDetails.isCanceled) {
                  setOwnValue(next);
                }
              }}
            />
          </ItemToStringValueContext>
        </FieldFocusContext>
      </FieldBoxContext>
    </SetFieldBoxContext>
  );
}

// Tracks whether the focus is in the field's box or in the popup. React's
// focus events bubble, and a blur whose relatedTarget, the element that gets
// the focus, is in neither leaves them, as React documents for focus that
// enters and leaves a parent. The popup is in a portal, outside the box, so it
// reports its own focus events. When a focused element leaves the page, the
// HTML spec moves the focus to the body without a blur event. React calls a
// callback ref with null before it updates the DOM, and with the new element
// after, as it documents, so a microtask after the commit checks where the
// focus is, which also lets a changed ref put the popup back first. A focused
// element that leaves the open popup, such as a button that adds the typed
// item, is caught by a MutationObserver on the popup.
function useFieldFocus(fieldBox: HTMLElement | undefined): FieldFocus {
  const [focused, setFocused] = useState(false);
  const popup = useRef<HTMLElement | null>(null);
  const popupObserver = useRef<MutationObserver | undefined>(undefined);
  // The box, read in the handlers, so that a box that changed in the same
  // commit is the one checked.
  const fieldBoxRef = useRef(fieldBox);
  useLayoutEffect(() => {
    fieldBoxRef.current = fieldBox;
  }, [fieldBox]);
  const onFocus = useCallback(() => {
    setFocused(true);
  }, []);
  const onBlur = useCallback((event: FocusEvent) => {
    if (
      !isIn(fieldBoxRef.current, event.relatedTarget) &&
      !isIn(popup.current, event.relatedTarget)
    ) {
      setFocused(false);
    }
  }, []);
  const popupRef = useCallback((element: HTMLElement | null) => {
    const previous = popup.current;
    popup.current = element;
    if (element === null) {
      popupObserver.current?.disconnect();
      popupObserver.current = undefined;
      if (previous !== null) {
        const { ownerDocument } = previous;
        queueMicrotask(() => {
          if (!holdsFocus(fieldBoxRef.current, popup.current, ownerDocument.activeElement)) {
            setFocused(false);
          }
        });
      }
    } else {
      const observer = new MutationObserver(() => {
        if (!holdsFocus(fieldBoxRef.current, popup.current, element.ownerDocument.activeElement)) {
          setFocused(false);
        }
      });
      observer.observe(element, { childList: true, subtree: true });
      popupObserver.current = observer;
    }
  }, []);
  return useMemo(
    () => ({ focused, onFocus, onBlur, popupRef }),
    [focused, onFocus, onBlur, popupRef],
  );
}

// Whether the focus, on active, is in the field's box or in the popup.
function holdsFocus(
  fieldBox: HTMLElement | undefined,
  popup: HTMLElement | null,
  active: Element | null,
): boolean {
  return isIn(fieldBox, active) || isIn(popup, active);
}

// Whether target is container or inside it.
function isIn(container: HTMLElement | null | undefined, target: EventTarget | null): boolean {
  return (
    container !== null &&
    container !== undefined &&
    target instanceof Node &&
    container.contains(target)
  );
}

/**
 * What a `Combobox` shows of its picked value, such as in a `ComboboxTrigger`:
 * the value's label, its child's rendering of the value, or `placeholder`
 * while no value is picked. It renders no element of its own.
 *
 * @param props The props of Base UI's combobox value, such as `placeholder`
 * and its child.
 * @returns The value's text.
 *
 * @example
 * <ComboboxValue placeholder='No fruit' />
 */
export function ComboboxValue(props: ComboboxPrimitive.Value.Props): ReactNode {
  return <ComboboxPrimitive.Value {...props} />;
}

/**
 * A button that opens and closes a `Combobox`'s popup, with a chevron after
 * its content. Its `render` prop renders it as another element, such as a
 * `Button`.
 *
 * @param props The props of Base UI's combobox trigger.
 * @returns The trigger.
 *
 * @example
 * <ComboboxTrigger render={<Button variant='outline' />}>
 *   <ComboboxValue placeholder='Pick a fruit' />
 * </ComboboxTrigger>
 */
export function ComboboxTrigger({
  className,
  children,
  ...props
}: StyledProps<ComboboxPrimitive.Trigger.Props>): ReactNode {
  return (
    <ComboboxPrimitive.Trigger
      data-slot='combobox-trigger'
      className={cn("[&_svg:not([class*='size-'])]:size-3.5", className)}
      {...props}
    >
      {children}
      <ChevronDown className='pointer-events-none size-3.5 text-muted-foreground' />
    </ComboboxPrimitive.Trigger>
  );
}

// Base UI's button that clears the combobox's value.
function ComboboxClear(): ReactNode {
  return (
    <ComboboxPrimitive.Clear
      data-slot='combobox-clear'
      aria-label='Clear selection'
      render={<InputGroupButton size='icon-xs' />}
    >
      <X className='pointer-events-none' />
    </ComboboxPrimitive.Clear>
  );
}

/**
 * The props of `ComboboxInput`: Base UI's combobox input's, except `disabled`,
 * since the `Combobox`'s `disabled` disables the whole field, the classes of
 * the field's box, and which buttons stand at its end.
 *
 * @example
 * const props: ComboboxInputProps = { placeholder: 'Pick a framework', showClear: true };
 */
export interface ComboboxInputProps extends Omit<
  StyledProps<ComboboxPrimitive.Input.Props>,
  'disabled'
> {
  /** The classes of the field's box, such as a width. */
  readonly className?: string;
  /** Whether a button at the field's end opens and closes the popup, `true` when left out. */
  readonly showTrigger?: boolean;
  /**
   * Whether Base UI's button that clears the picked value is at the field's
   * end, while Base UI shows it, `false` when left out.
   */
  readonly showClear?: boolean;
  /** More content of the field's box, shown between the input and its buttons. */
  readonly children?: ReactNode;
}

/**
 * The field of a `Combobox`, an `Input` in a box, with a button at its end
 * that opens the popup, and one that clears the value when `showClear` asks
 * for it. What is typed in it filters the combobox's items. It fills the width
 * of its box unless a class gives another. Its props other than `className`,
 * `showTrigger`, `showClear` and `children` go to the input, such as
 * `placeholder` and `onKeyDown`. The `Combobox`'s `disabled` disables it, with
 * its buttons.
 *
 * @param props The field's props.
 * @returns The field.
 *
 * @example
 * <ComboboxInput placeholder='Pick a framework' showClear className='w-48' />
 */
export function ComboboxInput({
  className,
  children,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxInputProps): ReactNode {
  const setFieldBox = useContext(SetFieldBoxContext);
  const fieldBoxRef = useCallback(
    (element: HTMLDivElement | null) => {
      setFieldBox?.(element ?? undefined);
    },
    [setFieldBox],
  );
  return (
    <ComboboxPrimitive.InputGroup
      ref={fieldBoxRef}
      render={<InputGroup className={cn('w-auto', className)} />}
    >
      <ComboboxPrimitive.Input render={<InputGroupInput />} {...props} />
      <InputGroupAddon align='inline-end'>
        {showTrigger && (
          <InputGroupButton
            render={<ComboboxTrigger />}
            size='icon-xs'
            data-slot='input-group-button'
            aria-label='Open popup'
            className='data-pressed:bg-transparent'
          />
        )}
        {showClear && <ComboboxClear />}
      </InputGroupAddon>
      {children}
    </ComboboxPrimitive.InputGroup>
  );
}

/**
 * The props of `ComboboxContent`: Base UI's combobox popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: ComboboxContentProps = { side: 'top', className: 'w-40' };
 */
export interface ComboboxContentProps
  extends
    StyledProps<ComboboxPrimitive.Popup.Props>,
    Pick<
      ComboboxPrimitive.Positioner.Props,
      'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'
    > {}

/**
 * The popup of an open `Combobox`, below its field, the box of its
 * `ComboboxInput`, and aligned with its start unless `side` and `align` say
 * otherwise, 6 px away, as wide as the field, unless a class makes it wider.
 * The field is the box of `ComboboxChips` for a combobox with `multiple`. The
 * popup stands against the element given as `anchor` instead, or against the
 * `ComboboxTrigger` when the field is in the popup, and is then as wide as
 * that. It holds the combobox's `ComboboxList`
 * and `ComboboxEmpty`.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <ComboboxContent>
 *   <ComboboxEmpty>No framework found.</ComboboxEmpty>
 *   <ComboboxList>
 *     {(item: string) => (
 *       <ComboboxItem key={item} value={item}>
 *         {item}
 *       </ComboboxItem>
 *     )}
 *   </ComboboxList>
 * </ComboboxContent>
 */
export function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  alignOffset = 0,
  anchor,
  ref,
  onFocus,
  onBlur,
  ...props
}: ComboboxContentProps): ReactNode {
  const fieldBox = useContext(FieldBoxContext);
  // The popup reports its focus to the combobox, through its ref and its focus
  // events, and the caller's ref and handlers get them too.
  const fieldFocus = useContext(FieldFocusContext);
  const comboboxPopupRef = fieldFocus?.popupRef;
  const popupRef = useMemo(
    () => mergeRefs<HTMLDivElement>([comboboxPopupRef, ref]),
    [comboboxPopupRef, ref],
  );
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor ?? fieldBox}
        className='isolate z-50'
      >
        <SetFieldBoxContext value={undefined}>
          <ComboboxPrimitive.Popup
            ref={popupRef}
            onFocus={(event) => {
              onFocus?.(event);
              fieldFocus?.onFocus();
            }}
            onBlur={(event) => {
              onBlur?.(event);
              fieldFocus?.onBlur(event);
            }}
            data-slot='combobox-content'
            className={cn(
              'group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-7 *:data-[slot=input-group]:border-none *:data-[slot=input-group]:bg-input/20 *:data-[slot=input-group]:shadow-none dark:bg-popover',
              className,
            )}
            {...props}
          />
        </SetFieldBoxContext>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

/**
 * The list of a `Combobox`'s items, which scrolls once it is taller than 18 rem
 * less the room of a field, or than the room below the field. Its child is a
 * function that renders an item, or a group with a `ComboboxGroup`, from the
 * items that match the typed text.
 *
 * @param props The props of Base UI's combobox list.
 * @returns The list.
 *
 * @example
 * <ComboboxList>
 *   {(item: string) => (
 *     <ComboboxItem key={item} value={item}>
 *       {item}
 *     </ComboboxItem>
 *   )}
 * </ComboboxList>
 */
export function ComboboxList({
  className,
  ...props
}: StyledProps<ComboboxPrimitive.List.Props>): ReactNode {
  return (
    <ComboboxPrimitive.List
      data-slot='combobox-list'
      className={cn(
        'max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0',
        className,
      )}
      {...props}
    />
  );
}

/**
 * An item of a `ComboboxList`, on the accent background while highlighted. A
 * click on it, or Enter while it is highlighted, picks it. A check mark at its
 * end shows while it is picked.
 *
 * @param props The props of Base UI's combobox item, such as `value`, the item
 * it shows, and `disabled`.
 * @returns The item.
 *
 * @example
 * <ComboboxItem value={fruit}>{fruit}</ComboboxItem>
 */
export function ComboboxItem({
  className,
  children,
  ...props
}: StyledProps<ComboboxPrimitive.Item.Props>): ReactNode {
  return (
    <ComboboxPrimitive.Item
      data-slot='combobox-item'
      className={cn(
        "relative flex min-h-7 w-full cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className='pointer-events-none absolute right-2 flex items-center justify-center' />
        }
      >
        <Check className='pointer-events-none' />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

/**
 * A group of a `ComboboxList`'s items, the group's `items`, which its
 * `ComboboxCollection` renders under its `ComboboxGroupLabel`.
 *
 * @param props The props of Base UI's combobox group, such as `items`.
 * @returns The group.
 *
 * @example
 * <ComboboxGroup items={group.items}>
 *   <ComboboxGroupLabel>{group.label}</ComboboxGroupLabel>
 *   <ComboboxCollection>
 *     {(fruit: string) => (
 *       <ComboboxItem key={fruit} value={fruit}>
 *         {fruit}
 *       </ComboboxItem>
 *     )}
 *   </ComboboxCollection>
 * </ComboboxGroup>
 */
export function ComboboxGroup({
  className,
  ...props
}: StyledProps<ComboboxPrimitive.Group.Props>): ReactNode {
  return (
    <ComboboxPrimitive.Group data-slot='combobox-group' className={cn(className)} {...props} />
  );
}

/**
 * The muted label of a `ComboboxGroup`, over its items, which also names the
 * group for assistive technology.
 *
 * @param props The props of Base UI's combobox group label.
 * @returns The label.
 *
 * @example
 * <ComboboxGroupLabel>Fruits</ComboboxGroupLabel>
 */
export function ComboboxGroupLabel({
  className,
  ...props
}: StyledProps<ComboboxPrimitive.GroupLabel.Props>): ReactNode {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot='combobox-group-label'
      className={cn('px-2 py-1 text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * The items of a `ComboboxGroup` that match the typed text, each rendered by
 * its child, a function. It renders no element of its own.
 *
 * @param props The props of Base UI's combobox collection: its child.
 * @returns The items.
 *
 * @example
 * <ComboboxCollection>
 *   {(fruit: string) => (
 *     <ComboboxItem key={fruit} value={fruit}>
 *       {fruit}
 *     </ComboboxItem>
 *   )}
 * </ComboboxCollection>
 */
export function ComboboxCollection(props: ComboboxPrimitive.Collection.Props): ReactNode {
  return <ComboboxPrimitive.Collection {...props} />;
}

/**
 * What a `Combobox`'s popup shows while none of its items matches the typed
 * text. It stays in the page, empty while items match, so that assistive
 * technology reads its text out when it shows.
 *
 * @param props The props of Base UI's combobox empty.
 * @returns The box of the text.
 *
 * @example
 * <ComboboxEmpty>No framework found.</ComboboxEmpty>
 */
export function ComboboxEmpty({
  className,
  ...props
}: StyledProps<ComboboxPrimitive.Empty.Props>): ReactNode {
  return (
    <ComboboxPrimitive.Empty
      data-slot='combobox-empty'
      className={cn(
        'flex w-full justify-center py-2 text-center text-xs/relaxed text-muted-foreground empty:py-0',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A line between the groups or items of a `ComboboxList`.
 *
 * @param props The props of Base UI's combobox separator.
 * @returns The line.
 *
 * @example
 * <ComboboxSeparator />
 */
export function ComboboxSeparator({
  className,
  ...props
}: StyledProps<ComboboxPrimitive.Separator.Props>): ReactNode {
  return (
    <ComboboxPrimitive.Separator
      data-slot='combobox-separator'
      className={cn('-mx-1 my-1 h-px bg-border/50', className)}
      {...props}
    />
  );
}

/**
 * The field of a `Combobox` with `multiple`, in the look of an input: a box
 * that holds a `ComboboxChipList`, with a `ComboboxChip` for each picked
 * value, and a `ComboboxChipsInput`. A press in the box away from its chips'
 * buttons focuses the input. The combobox's popup stands below the whole box.
 *
 * @param props The props of Base UI's combobox chips, such as `ref`.
 * @returns The box.
 *
 * @example
 * <ComboboxChips>
 *   <ComboboxChipList limit={3}>
 *     {(value: string) => <ComboboxChip removeLabel={`Remove ${value}`}>{value}</ComboboxChip>}
 *   </ComboboxChipList>
 *   <ComboboxChipsInput placeholder='Add a framework' />
 * </ComboboxChips>
 */
export function ComboboxChips({
  className,
  ref,
  onFocus,
  onBlur,
  onMouseDown,
  ...props
}: StyledProps<ComboboxPrimitive.Chips.Props>): ReactNode {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fieldFocus = useContext(FieldFocusContext);
  const setFieldBox = useContext(SetFieldBoxContext);
  // The box is the field's, which the popup stands against, and the caller's
  // ref gets it too.
  const boxRef = useMemo(
    () =>
      mergeRefs<HTMLDivElement>([
        (element): void => {
          setFieldBox?.(element ?? undefined);
        },
        ref,
      ]),
    [setFieldBox, ref],
  );
  return (
    <ChipsInputRefContext value={inputRef}>
      <ComboboxPrimitive.Chips
        ref={boxRef}
        data-slot='combobox-chips'
        className={cn(
          'flex min-h-7 flex-wrap items-center gap-1 rounded-md border border-input bg-input/20 bg-clip-padding px-2 py-0.5 text-xs/relaxed transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30 has-aria-invalid:border-destructive has-aria-invalid:ring-2 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1 has-data-[slot=combobox-chip-more]:px-1 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40',
          className,
        )}
        // The box reports its focus to the combobox, which also counts the
        // focus in its popup as the field's.
        onFocus={(event) => {
          onFocus?.(event);
          fieldFocus?.onFocus();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          fieldFocus?.onBlur(event);
        }}
        onMouseDown={(event) => {
          onMouseDown?.(event);
          if (!pressesFocusable(event.currentTarget, event.target)) {
            // The press would move the focus out of the box, so the input
            // takes it instead.
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}
        {...props}
      />
    </ChipsInputRefContext>
  );
}

// Whether a press on target, inside box, lands on an element of the box that
// takes the focus itself, such as the input, a chip or a chip's button.
function pressesFocusable(box: HTMLElement, target: EventTarget): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  const focusable = target.closest('input, textarea, select, button, a[href], [tabindex]');
  return focusable !== null && focusable !== box && box.contains(focusable);
}

// The look of a chip, which ComboboxChipList's chip of the hidden values
// shares.
const CHIP_CLASSES =
  'flex h-[calc(--spacing(4.75))] w-fit items-center justify-center gap-1 rounded-xs bg-muted-foreground/10 px-1.5 text-xs/relaxed font-medium whitespace-nowrap text-foreground';

/**
 * The props of `ComboboxChip`: Base UI's combobox chip's, whether it has a
 * button that removes it, and that button's name.
 *
 * @example
 * const props: ComboboxChipProps = { removeLabel: 'Remove Astro', children: 'Astro' };
 */
export interface ComboboxChipProps extends StyledProps<ComboboxPrimitive.Chip.Props> {
  /** Whether a button at the chip's end removes its value, `true` when left out. */
  readonly showRemove?: boolean;
  /**
   * The name of the button that removes the chip's value, for assistive
   * technology, such as `'Remove Astro'`, `'Remove'` when left out.
   */
  readonly removeLabel?: string;
}

/**
 * A picked value of a `Combobox` with `multiple`, in its `ComboboxChips`, with
 * a button at its end that removes it unless `showRemove` is `false`, named by
 * `removeLabel`. Backspace or Delete removes it too while it has the focus.
 *
 * @param props The chip's props.
 * @returns The chip.
 *
 * @example
 * <ComboboxChip removeLabel='Remove Astro'>Astro</ComboboxChip>
 */
export function ComboboxChip({
  className,
  children,
  showRemove = true,
  removeLabel = 'Remove',
  ...props
}: ComboboxChipProps): ReactNode {
  return (
    <ComboboxPrimitive.Chip
      data-slot='combobox-chip'
      className={cn(
        CHIP_CLASSES,
        'has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0',
        className,
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant='ghost' size='icon-xs' />}
          className='-ml-1 opacity-50 hover:opacity-100'
          data-slot='combobox-chip-remove'
          aria-label={removeLabel}
        >
          <X className='pointer-events-none' />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

/**
 * The props of `ComboboxChipList`: how many chips it shows while its field
 * doesn't have the focus, the name of the chip of the others, and how it
 * renders a chip.
 *
 * @template TValue The type of a picked value.
 *
 * @example
 * const props: ComboboxChipListProps<string> = {
 *   limit: 3,
 *   children: (value) => <ComboboxChip>{value}</ComboboxChip>,
 * };
 */
export interface ComboboxChipListProps<TValue> {
  /**
   * How many chips show while the focus is outside the field, a non-negative
   * integer, every chip when left out.
   */
  readonly limit?: number;
  /**
   * The name of the chip of the hidden values, for assistive technology, from
   * how many they are, `'2 more'` for 2 when left out.
   */
  readonly moreLabel?: (count: number) => string;
  /** Renders the chip of a picked value, at its index among the picked values. */
  readonly children: (value: TValue, index: number) => ReactNode;
}

/**
 * The chips of a `Combobox` with `multiple`, in its `ComboboxChips`: its
 * child, a function, renders a `ComboboxChip` for each picked value, which
 * needs no `key`. With `limit`, the first `limit` chips show, and a chip `+2`,
 * in the chips' look, stands for 2 more, named by `moreLabel`, while the focus
 * is outside the field. While the field has the focus, such as after a press in
 * it, every chip shows, so that each can be seen and removed. The field is the
 * `ComboboxChips` it is in, with the combobox's popup.
 *
 * A chip keeps its element while its value stays picked. A picked object is
 * known by the combobox's `itemToStringValue` when it has one, and otherwise by
 * its identity, so a caller that passes new objects equal to the picked ones
 * gives the combobox an `itemToStringValue`.
 *
 * @template TValue The type of a picked value, `string` unless the child's
 * parameter says another, such as an object of the combobox's items.
 * @param props The list's props.
 * @returns The chips.
 * @throws {Error} When `limit` is not undefined or a non-negative integer.
 *
 * @example
 * <ComboboxChipList limit={3}>
 *   {(value: string) => <ComboboxChip removeLabel={`Remove ${value}`}>{value}</ComboboxChip>}
 * </ComboboxChipList>
 */
export function ComboboxChipList<TValue = string>({
  limit,
  moreLabel = defaultMoreLabel,
  children,
}: ComboboxChipListProps<TValue>): ReactNode {
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 0)) {
    throw new Error(
      `'limit' must be undefined or a non-negative integer, got ${formatValue(limit)}`,
    );
  }
  const focused = useContext(FieldFocusContext)?.focused ?? false;
  const itemToStringValue = useContext(ItemToStringValueContext);
  const [objectKeys] = useState(() => new ObjectKeys());
  return (
    <ComboboxPrimitive.Value>
      {(values: readonly TValue[]) => {
        const shown = focused || limit === undefined ? values : values.slice(0, limit);
        const hidden = values.length - shown.length;
        const keys = chipKeys(
          shown,
          itemToStringValue === undefined
            ? (value): string => objectKeys.keyOf(value)
            : (value): string => `item:${itemToStringValue(value)}`,
        );
        return (
          <>
            {shown.map((value, index) => (
              <Fragment key={keys[index]}>{children(value, index)}</Fragment>
            ))}
            {hidden > 0 && (
              <span data-slot='combobox-chip-more' className={CHIP_CLASSES}>
                <span aria-hidden='true'>+{hidden}</span>
                <span className='sr-only'>{moreLabel(hidden)}</span>
              </span>
            )}
          </>
        );
      }}
    </ComboboxPrimitive.Value>
  );
}

function defaultMoreLabel(count: number): string {
  return `${count} more`;
}

// The keys of objects by identity: an object keeps the key it first got, so a
// picked object keeps its chip while it stays picked. It is a cache, which
// adds a key the first time it meets an object.
class ObjectKeys {
  readonly #keys = new WeakMap<object, string>();
  #next = 0;

  keyOf(value: object): string {
    const known = this.#keys.get(value);
    if (known !== undefined) {
      return known;
    }
    const key = `object:${this.#next}`;
    this.#next += 1;
    this.#keys.set(value, key);
    return key;
  }
}

// A key for each value: a primitive's type and text, or an object's key from
// objectKey, with a count after a value that came before.
function chipKeys(values: readonly unknown[], objectKey: (value: object) => string): string[] {
  const seen = new Map<string, number>();
  return values.map((value) => {
    const key =
      (typeof value === 'object' && value !== null) || typeof value === 'function'
        ? objectKey(value)
        : `${typeof value}:${String(value)}`;
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    return count === 0 ? key : `${key}#${count}`;
  });
}

/**
 * The text field of a `ComboboxChips`, after its chips, which fills the rest
 * of its line. What is typed in it filters the combobox's items. The
 * `Combobox`'s `disabled` disables it.
 *
 * @param props The props of Base UI's combobox input, such as `placeholder`,
 * except `disabled`.
 * @returns The input.
 *
 * @example
 * <ComboboxChipsInput placeholder='Add a framework' />
 */
export function ComboboxChipsInput({
  className,
  ref,
  ...props
}: Omit<StyledProps<ComboboxPrimitive.Input.Props>, 'disabled'>): ReactNode {
  // The box's ref gets the input, so that a press in the box focuses it, and
  // the caller's ref gets it too.
  const boxInputRef = useContext(ChipsInputRefContext);
  const inputRef = useMemo(
    () => mergeRefs<HTMLInputElement>([boxInputRef, ref]),
    [boxInputRef, ref],
  );
  return (
    <ComboboxPrimitive.Input
      ref={inputRef}
      data-slot='combobox-chip-input'
      className={cn('min-w-16 flex-1 outline-none', className)}
      {...props}
    />
  );
}
