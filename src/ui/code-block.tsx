import { formatValue } from '@mrzli-jslib/inspect';
import { Check, Copy } from 'lucide-react';
import { type ComponentProps, type ReactNode, use } from 'react';

import { cn } from '../cn';
import { Button, type ButtonProps } from './button';
import { CodeBlockActionsPlaceContext, CodeBlockLayoutContext } from './code-block-context';
import type { CodeBlockLineVariant, CodeBlockSize, CodeBlockVariant } from './code-block-variants';

// Adapted from shadcn's code block (base-mira), fetched 2026-12-05. Its looks,
// sizes and lines' looks are in code-block-variants.ts, and what its parts
// know of the parts around them in code-block-context.ts. Its paddings and
// colors are variables that the CodeBlock sets from its size and look, and
// whether it has a header or a footer, and that its parts read with plain
// classes, and the classes of an actions' place and of a line's numbers and
// wrapping are chosen in code from context, so that a caller's class wins,
// where shadcn's match the attributes of the parts around them. Its thin
// scrollbar is an explicit class, where shadcn's is a utility of
// shadcn/tailwind.css, and it has no fades at its edges (scroll-fade-x and
// scroll-fade-y), utilities of that stylesheet too. The copy button shows
// whether its value was copied from its `copied` prop, and copies nothing
// itself, where shadcn's writes to the clipboard and resets itself after two
// seconds. Its icons are Lucide's.

/**
 * The props of `CodeBlock`: the `<div>`'s, and its look and size.
 *
 * @example
 * const props: CodeBlockProps = { variant: 'destructive', size: 'sm' };
 */
export interface CodeBlockProps extends ComponentProps<'div'> {
  /** The look, `'default'` when left out. */
  readonly variant?: CodeBlockVariant;
  /** The size, `'default'` when left out. */
  readonly size?: CodeBlockSize;
}

// The classes of a code block by its size: its text, and the variables of its
// paddings that its parts read.
const SIZE_CLASSES = {
  default:
    'text-sm [--code-block-actions-inset:--spacing(2)] [--code-block-after-header:--spacing(2)] [--code-block-x:--spacing(3)] [--code-block-y:--spacing(3)]',
  sm: 'text-xs [--code-block-actions-inset:--spacing(1.5)] [--code-block-after-header:--spacing(1.5)] [--code-block-x:--spacing(2)] [--code-block-y:--spacing(2)]',
} as const satisfies Record<CodeBlockSize, string>;

// The classes of a code block by its look: its border and text, and the
// variables of the colors that its header and title read.
const VARIANT_CLASSES = {
  default:
    'border border-input text-foreground [--code-block-header-color:var(--muted-foreground)] [--code-block-title-color:var(--foreground)] has-[>[data-slot=code-block-content]:focus-visible]:border-ring dark:bg-input/30',
  destructive:
    'border border-destructive/30 text-destructive [--code-block-header-color:var(--destructive)] [--code-block-title-color:var(--destructive)] dark:border-destructive/40',
} as const satisfies Record<CodeBlockVariant, string>;

/**
 * A box of code, such as a file or a command's output: a `CodeBlockContent`,
 * which scrolls, with a `CodeBlockHeader` above it and a `CodeBlockFooter`
 * below it when it has them. A `CodeBlockActions` that is its child stands
 * over the code, at the top's end, and shows while the pointer is over the
 * block or the focus in it.
 *
 * @param props The `<div>`'s props, and its `variant` and `size`.
 * @returns The code block.
 *
 * @example
 * <CodeBlock>
 *   <CodeBlockHeader>
 *     <CodeBlockTitle>fruits.ts</CodeBlockTitle>
 *   </CodeBlockHeader>
 *   <CodeBlockContent>{code}</CodeBlockContent>
 * </CodeBlock>
 */
export function CodeBlock({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: CodeBlockProps): ReactNode {
  return (
    <CodeBlockActionsPlaceContext value='over'>
      <div
        data-slot='code-block'
        data-variant={variant}
        data-size={size}
        className={cn(
          'group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-md has-[>[data-slot=code-block-content]:focus-visible]:ring-2 has-[>[data-slot=code-block-content]:focus-visible]:ring-ring/30 [:where(&:has(>[data-slot=code-block-footer]))]:[--code-block-content-bottom:--spacing(2)] [:where(&:has(>[data-slot=code-block-header]))]:[--code-block-content-top:var(--code-block-after-header)]',
          SIZE_CLASSES[size],
          VARIANT_CLASSES[variant],
          className,
        )}
        {...props}
      />
    </CodeBlockActionsPlaceContext>
  );
}

/**
 * The top of a `CodeBlock`: a row with its `CodeBlockTitle`, and a
 * `CodeBlockActions` at its end, in the muted color, or the destructive color
 * in a destructive block.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <CodeBlockHeader>
 *   <CodeBlockTitle>fruits.ts</CodeBlockTitle>
 * </CodeBlockHeader>
 */
export function CodeBlockHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <CodeBlockActionsPlaceContext value='row'>
      <div
        data-slot='code-block-header'
        className={cn(
          'flex min-w-0 shrink-0 items-center gap-2 px-(--code-block-x) pt-(--code-block-y) text-(--code-block-header-color) [:where(&>:has(>[data-slot=code-block-title]))]:min-w-0',
          className,
        )}
        {...props}
      />
    </CodeBlockActionsPlaceContext>
  );
}

/**
 * The title of a `CodeBlock`, such as a file's name, cut short with an
 * ellipsis when it doesn't fit. An icon in it stands before its text.
 *
 * @param props The `<div>`'s props.
 * @returns The title.
 *
 * @example
 * <CodeBlockTitle>
 *   <FileCode />
 *   fruits.ts
 * </CodeBlockTitle>
 */
export function CodeBlockTitle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='code-block-title'
      className={cn(
        'min-w-0 truncate font-sans text-xs font-medium text-(--code-block-title-color) [:where(&_svg)]:pointer-events-none [:where(&_svg)]:inline-block [:where(&_svg)]:size-3.5 [:where(&_svg)]:align-middle [:where(&>svg)]:me-1.5',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The buttons of a `CodeBlock`, such as a `CodeBlockCopyButton`: at the end
 * of a `CodeBlockHeader` or a `CodeBlockFooter`, or, as a child of the
 * `CodeBlock`, over the code at the top's end, where its buttons stand on the
 * background and show while the pointer is over the block or the focus in it,
 * and always on a touch screen.
 *
 * @param props The `<div>`'s props.
 * @returns The actions.
 *
 * @example
 * <CodeBlockActions>
 *   <CodeBlockCopyButton copied={copied} onClick={copy} />
 * </CodeBlockActions>
 */
export function CodeBlockActions({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const place = use(CodeBlockActionsPlaceContext);
  return (
    <div
      data-slot='code-block-actions'
      className={cn(
        'flex shrink-0 items-center gap-1',
        place === 'row'
          ? '-my-1 ms-auto -me-1.5'
          : 'absolute end-(--code-block-actions-inset) top-(--code-block-actions-inset) z-10 opacity-0 transition-opacity group-focus-within/code-block:opacity-100 group-hover/code-block:opacity-100 pointer-coarse:opacity-100 [:where(&>button)]:bg-background [:where(&>button)]:ring-1 [:where(&>button)]:ring-foreground/10',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `CodeBlockCopyButton`: a `Button`'s, and whether the code was
 * copied.
 *
 * @example
 * const props: CodeBlockCopyButtonProps = { copied: true };
 */
export interface CodeBlockCopyButtonProps extends ButtonProps {
  /** Whether the code was copied, `false` when left out. */
  readonly copied?: boolean;
}

/**
 * A button that copies a `CodeBlock`'s code, a small ghost `Button` with a
 * copy icon named "Copy", or a check named "Copied" while `copied` is `true`,
 * which assistive technology then reads out. It copies nothing itself: its
 * `onClick` writes the code to the clipboard, and sets `copied` until it
 * should show the copy icon again.
 *
 * @param props The button's props, and `copied`.
 * @returns The button.
 * @throws {Error} When `variant` is not one of `BUTTON_VARIANTS`, or `size`
 * not one of `BUTTON_SIZES`.
 *
 * @example
 * <CodeBlockCopyButton
 *   copied={copied}
 *   onClick={() => {
 *     void navigator.clipboard.writeText(code).then(() => { setCopied(true); });
 *   }}
 * />
 */
export function CodeBlockCopyButton({
  copied = false,
  variant = 'ghost',
  size = 'icon-xs',
  ...props
}: CodeBlockCopyButtonProps): ReactNode {
  return (
    <>
      <Button
        data-slot='code-block-copy-button'
        data-copied={copied || undefined}
        variant={variant}
        size={size}
        aria-label={copied ? 'Copied' : 'Copy'}
        {...props}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      <span aria-live='polite' className='sr-only'>
        {copied ? 'Copied' : ''}
      </span>
    </>
  );
}

/**
 * The props of `CodeBlockContent`: the `<pre>`'s, and how it lays out its
 * lines.
 *
 * @example
 * const props: CodeBlockContentProps = { lineNumbers: true, startLine: 10 };
 */
export interface CodeBlockContentProps extends ComponentProps<'pre'> {
  /** Whether long lines wrap, `false` when left out, when the code scrolls sideways. */
  readonly wrap?: boolean;
  /** Whether each line shows its number, `false` when left out. */
  readonly lineNumbers?: boolean;
  /** The number of the first line, `1` when left out. */
  readonly startLine?: number;
}

/**
 * The code of a `CodeBlock`, which scrolls, in a monospaced font, left to
 * right in any direction of the page, and takes the focus so that the
 * keyboard scrolls it. Its children are the code, or its
 * `CodeBlockLine`s. With `lineNumbers`, each line shows its number, from
 * `startLine`, and code given as a string is split into lines.
 *
 * @param props The `<pre>`'s props, and `wrap`, `lineNumbers` and
 * `startLine`.
 * @returns The content.
 * @throws {Error} When `startLine` is not an integer.
 *
 * @example
 * <CodeBlockContent lineNumbers>{'const fruit = "apple";\nconst color = "red";'}</CodeBlockContent>
 */
export function CodeBlockContent({
  className,
  children,
  style,
  wrap = false,
  lineNumbers = false,
  startLine = 1,
  ...props
}: CodeBlockContentProps): ReactNode {
  if (!Number.isInteger(startLine)) {
    throw new Error(`'startLine' must be an integer, got ${formatValue(startLine)}`);
  }
  return (
    <CodeBlockLayoutContext value={{ numbered: lineNumbers, wrap }}>
      <pre
        data-slot='code-block-content'
        data-wrap={wrap || undefined}
        data-numbered={lineNumbers || undefined}
        dir='ltr'
        // The code scrolls, and the keyboard scrolls it only while it has the
        // focus, which WCAG asks of an area that scrolls.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        style={{ counterReset: `line ${startLine - 1}`, ...style }}
        className={cn(
          'min-h-0 min-w-0 [scrollbar-width:thin] overflow-auto px-(--code-block-x) pt-[var(--code-block-content-top,var(--code-block-y))] pb-[var(--code-block-content-bottom,var(--code-block-y))] text-start font-mono leading-relaxed outline-none',
          wrap && 'wrap-break-word whitespace-pre-wrap',
          className,
        )}
        {...props}
      >
        <code
          data-slot='code-block-code'
          className={cn(
            'grid min-h-lh content-start',
            lineNumbers && 'grid-cols-[auto_1fr]',
            wrap ? 'min-w-0' : 'min-w-max',
          )}
        >
          {lineNumbers && typeof children === 'string'
            ? children
                .replace(/\n$/u, '')
                .split('\n')
                .map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)
            : children}
        </code>
      </pre>
    </CodeBlockLayoutContext>
  );
}

/**
 * The props of `CodeBlockLine`: the `<span>`'s, and its look.
 *
 * @example
 * const props: CodeBlockLineProps = { variant: 'removed' };
 */
export interface CodeBlockLineProps extends ComponentProps<'span'> {
  /** The look, `'default'` when left out. */
  readonly variant?: CodeBlockLineVariant;
}

// The classes of a line by its look.
const LINE_VARIANT_CLASSES = {
  default: '',
  added: "bg-muted after:content-['+']",
  removed: "bg-destructive/10 after:text-destructive after:content-['−']",
  highlighted: 'bg-muted',
} as const satisfies Record<CodeBlockLineVariant, string>;

/**
 * A line of a `CodeBlockContent`, across its whole width, with its number in
 * a content with `lineNumbers`. A line added in a diff has a `+` before it, a
 * removed one a `−`. An empty line holds a newline, so that copying the code
 * keeps it.
 *
 * @param props The `<span>`'s props, and its `variant`.
 * @returns The line.
 *
 * @example
 * <CodeBlockLine variant='added'>const fruit = "pear";</CodeBlockLine>
 */
export function CodeBlockLine({
  className,
  variant = 'default',
  children,
  ...props
}: CodeBlockLineProps): ReactNode {
  const { numbered } = use(CodeBlockLayoutContext);
  const empty =
    children === undefined ||
    children === null ||
    children === '' ||
    (Array.isArray(children) && children.length === 0);
  return (
    <span
      data-slot='code-block-line'
      data-variant={variant}
      className={cn(
        'relative -mx-(--code-block-x) block min-h-lh px-(--code-block-x) before:min-w-6 before:text-end before:text-muted-foreground after:absolute after:start-1 after:top-0 after:text-muted-foreground after:select-none',
        numbered &&
          "col-span-2 grid grid-cols-subgrid gap-x-3 [counter-increment:line] before:content-[counter(line)] before:select-none supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
        LINE_VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      <span data-slot='code-block-line-content' className='min-w-0'>
        {empty ? '\n' : children}
      </span>
    </span>
  );
}

/**
 * The bottom of a `CodeBlock`: a row in the muted color, such as for the
 * code's language, with a `CodeBlockActions` at its end.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <CodeBlockFooter>TypeScript</CodeBlockFooter>
 */
export function CodeBlockFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <CodeBlockActionsPlaceContext value='row'>
      <div
        data-slot='code-block-footer'
        className={cn(
          'flex min-w-0 shrink-0 items-center gap-2 px-(--code-block-x) pb-(--code-block-y) text-muted-foreground',
          className,
        )}
        {...props}
      />
    </CodeBlockActionsPlaceContext>
  );
}
