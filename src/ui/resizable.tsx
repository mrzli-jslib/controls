import { createContext, type ReactNode, useContext } from 'react';
import {
  Group,
  type GroupProps,
  type Orientation,
  Panel,
  type PanelProps,
  Separator,
  type SeparatorProps,
} from 'react-resizable-panels';

import { cn } from '../cn';

// Adapted from shadcn's resizable (base-mira), fetched 2026-12-05, on
// react-resizable-panels. The group adds no classes: react-resizable-panels
// sets its display, direction and size inline, which its docs say a class
// can't override, and shadcn's flex-col matches an aria-orientation that the
// group never renders. A handle's classes, and its grip's, are chosen in code
// from the group's orientation, through a context, so that a caller's class
// wins, where shadcn's match the handle's aria-orientation, which wins over a
// caller's class, and turn the grip with a child selector. A handle has the
// button's focus ring, 2 px where shadcn's is 1 px.

// The orientation of the ResizablePanelGroup around a handle.
const OrientationContext = createContext<Orientation>('horizontal');

// The classes of a handle in a group of each orientation: a vertical line
// between panels side by side, and a horizontal one between panels above each
// other, each with a wider area to grab through its after: element.
const HANDLE_CLASSES = {
  horizontal: 'w-px after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2',
  vertical: 'h-px w-full after:inset-x-0 after:top-1/2 after:h-1 after:-translate-y-1/2',
} as const satisfies Record<Orientation, string>;

// The classes of a handle's grip in a group of each orientation.
const GRIP_CLASSES = {
  horizontal: 'h-6 w-1',
  vertical: 'h-1 w-6',
} as const satisfies Record<Orientation, string>;

/**
 * A group of panels whose sizes the user changes by dragging the
 * `ResizableHandle`s between them, or with the arrow keys on a handle,
 * react-resizable-panels' group. Its panels stand side by side, or above
 * each other with `orientation='vertical'`. It fills the box it is in, with a
 * size that react-resizable-panels sets inline and a class can't change, so
 * the caller sizes that box.
 *
 * @param props The props of react-resizable-panels' group, such as
 * `orientation`, `defaultLayout` and `onLayoutChanged`.
 * @returns The group, a `<div>`.
 *
 * @example
 * <div className='h-48 border border-border'>
 *   <ResizablePanelGroup>
 *     <ResizablePanel defaultSize='30%'>Folders</ResizablePanel>
 *     <ResizableHandle withHandle />
 *     <ResizablePanel>Files</ResizablePanel>
 *   </ResizablePanelGroup>
 * </div>
 */
export function ResizablePanelGroup({
  orientation = 'horizontal',
  ...props
}: GroupProps): ReactNode {
  return (
    <OrientationContext.Provider value={orientation}>
      <Group data-slot='resizable-panel-group' orientation={orientation} {...props} />
    </OrientationContext.Provider>
  );
}

/**
 * A panel of a `ResizablePanelGroup`, react-resizable-panels' panel. Its
 * sizes, such as `defaultSize`, `minSize` and `maxSize`, are pixels as
 * numbers, and percentages of the group as strings without a unit or with
 * `%`. Its `className` goes to the element inside it that holds its children.
 *
 * @param props The props of react-resizable-panels' panel, such as
 * `defaultSize`, `minSize`, `collapsible` and `onResize`.
 * @returns The panel, a `<div>`.
 *
 * @example
 * <ResizablePanel defaultSize='30%' minSize='20%'>Folders</ResizablePanel>
 */
export function ResizablePanel(props: PanelProps): ReactNode {
  return <Panel data-slot='resizable-panel' {...props} />;
}

/**
 * The props of `ResizableHandle`: react-resizable-panels' separator's, and
 * whether it shows a grip.
 *
 * @example
 * const props: ResizableHandleProps = { withHandle: true };
 */
export interface ResizableHandleProps extends SeparatorProps {
  /** Whether a grip shows in the middle of the line, `false` when left out. */
  readonly withHandle?: boolean;
}

/**
 * The line between two `ResizablePanel`s that the user drags to change their
 * sizes, react-resizable-panels' separator: vertical between panels side by
 * side, horizontal between panels above each other. It takes the keyboard's
 * focus, and the arrow keys move it.
 *
 * @param props The props of react-resizable-panels' separator, such as
 * `disabled`, and `withHandle`.
 * @returns The handle, a `<div>` with the role `separator`.
 *
 * @example
 * <ResizableHandle withHandle />
 */
export function ResizableHandle({
  withHandle = false,
  className,
  ...props
}: ResizableHandleProps): ReactNode {
  const orientation = useContext(OrientationContext);
  return (
    <Separator
      data-slot='resizable-handle'
      className={cn(
        'relative flex items-center justify-center bg-border outline-none after:absolute focus-visible:ring-2 focus-visible:ring-ring/30',
        HANDLE_CLASSES[orientation],
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div className={cn('z-10 flex shrink-0 rounded-lg bg-border', GRIP_CLASSES[orientation])} />
      ) : undefined}
    </Separator>
  );
}
