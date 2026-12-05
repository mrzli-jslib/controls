import { type Context, createContext } from 'react';

// What the parts of a CodeBlock need to know of the parts around them, from
// shadcn's code block (base-mira), fetched 2026-12-05, whose classes match the
// attributes of those parts instead, which win over a caller's class. It is in
// a file of its own, since a component file exports only components.

// Where a CodeBlockActions stands: over the code, at the top's end, where it
// shows on hover, as a child of the CodeBlock (`'over'`), or at the end of a
// row, in a CodeBlockHeader or a CodeBlockFooter, or outside a CodeBlock
// (`'row'`).
export const CodeBlockActionsPlaceContext: Context<'over' | 'row'> = createContext<'over' | 'row'>(
  'row',
);

// How a CodeBlockContent lays out its lines: with their numbers, and wrapped.
export interface CodeBlockLayout {
  readonly numbered: boolean;
  readonly wrap: boolean;
}

export const CodeBlockLayoutContext: Context<CodeBlockLayout> = createContext<CodeBlockLayout>({
  numbered: false,
  wrap: false,
});
