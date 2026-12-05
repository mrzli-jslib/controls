/**
 * The looks of a `CodeBlock`: outlined in the input's border color
 * (`'default'`), or in the destructive color, such as for an error's output.
 *
 * @example
 * CODE_BLOCK_VARIANTS.map((variant) => <CodeBlock key={variant} variant={variant} />);
 */
export const CODE_BLOCK_VARIANTS = ['default', 'destructive'] as const;

/**
 * A look of a code block, one of `CODE_BLOCK_VARIANTS`.
 *
 * @example
 * const variant: CodeBlockVariant = 'destructive';
 */
export type CodeBlockVariant = (typeof CODE_BLOCK_VARIANTS)[number];

/**
 * The sizes of a `CodeBlock`: its text is 14 px with a padding of 12 px
 * (`'default'`), or 12 px with a padding of 8 px (`'sm'`).
 *
 * @example
 * CODE_BLOCK_SIZES.map((size) => <CodeBlock key={size} size={size} />);
 */
export const CODE_BLOCK_SIZES = ['default', 'sm'] as const;

/**
 * A size of a code block, one of `CODE_BLOCK_SIZES`.
 *
 * @example
 * const size: CodeBlockSize = 'sm';
 */
export type CodeBlockSize = (typeof CODE_BLOCK_SIZES)[number];

/**
 * The looks of a `CodeBlockLine`: plain (`'default'`), added in a diff, on
 * the muted color with a `+`, removed, on a tint of the destructive color with
 * a `−`, or highlighted, on the muted color.
 *
 * @example
 * CODE_BLOCK_LINE_VARIANTS.map((variant) => <CodeBlockLine key={variant} variant={variant} />);
 */
export const CODE_BLOCK_LINE_VARIANTS = ['default', 'added', 'removed', 'highlighted'] as const;

/**
 * A look of a code block's line, one of `CODE_BLOCK_LINE_VARIANTS`.
 *
 * @example
 * const variant: CodeBlockLineVariant = 'added';
 */
export type CodeBlockLineVariant = (typeof CODE_BLOCK_LINE_VARIANTS)[number];
