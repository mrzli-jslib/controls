import { formatValue } from '@mrzli-jslib/inspect';
import { type ComponentProps, type ReactNode, useRef, useState } from 'react';

import { Input } from './ui';

/**
 * The props of `DraftField`: an `Input`'s, without the ones the field holds
 * itself, and the applied text with what happens to it.
 *
 * @example
 * const props: DraftFieldProps = {
 *   value: '4',
 *   onApply: (text) => {
 *     const count = Number.parseInt(text, 10);
 *     if (Number.isInteger(count)) {
 *       setCount(count);
 *     }
 *   },
 *   'aria-label': 'Crates',
 * };
 */
export interface DraftFieldProps extends Omit<
  ComponentProps<typeof Input>,
  'value' | 'defaultValue' | 'onChange'
> {
  /** The applied text, which the field shows while it is not being edited, and which Esc puts back. */
  readonly value: string;
  /** Called with the text typed, on Enter or when the field loses the focus, when it differs from `value`. */
  readonly onApply: (text: string) => void;
  /** Called once the editing has ended, by Enter, Esc or the focus leaving, after `onApply` when that applied the text. */
  readonly onDone?: () => void;
}

/**
 * A text field that edits a draft of its `value` and applies it: the text
 * typed applies on Enter and when the field loses the focus, not while it is
 * typed, and Esc drops the draft and shows the applied text again. Enter and
 * Esc take the focus away. A caller's `onBlur` and `onKeyDown` run first; a key
 * handler that calls `preventDefault()` keeps the field's own Enter and Esc
 * from acting. The field shows the page's `value` whenever it is not being
 * edited, so a page that does not accept the text applied leaves the field
 * showing the old one.
 *
 * @param props An `Input`'s props, such as `aria-label` or `type`, with the
 * applied text.
 * @returns The field.
 * @throws {Error} When `value` is not a string.
 *
 * @example
 * <DraftField
 *   aria-label='Crates'
 *   value={String(count)}
 *   onApply={(text) => {
 *     const count = Number.parseInt(text, 10);
 *     if (Number.isInteger(count)) {
 *       setCount(count);
 *     }
 *   }}
 * />
 */
export function DraftField({
  value,
  onApply,
  onDone,
  onBlur,
  onKeyDown,
  ...props
}: DraftFieldProps): ReactNode {
  if (typeof value !== 'string') {
    throw new Error(`'value' must be a string, got ${formatValue(value)}`);
  }
  // The text typed while the field is being edited, undefined otherwise.
  const [draft, setDraft] = useState<string>();
  // Esc drops the draft and takes the focus away, and the blur that follows applies nothing.
  const cancelling = useRef(false);

  return (
    <Input
      {...props}
      value={draft ?? value}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        const typed = draft;
        const cancelled = cancelling.current;
        cancelling.current = false;
        setDraft(undefined);
        if (!cancelled && typed !== undefined && typed !== value) {
          onApply(typed);
        }
        onDone?.();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) {
          return;
        }
        if (event.key === 'Enter') {
          event.currentTarget.blur();
        } else if (event.key === 'Escape') {
          cancelling.current = true;
          event.currentTarget.blur();
        }
      }}
    />
  );
}
