import { formatValue } from '@mrzli-jslib/inspect';
import { type ReactNode, useMemo, useState } from 'react';

import type {
  CodeHighlighter,
  CodeHighlighterToken,
  CodeHighlighterTokens,
} from './code-highlighter';

// Adapted from shadcn's use-highlighted-code and highlighter (base-mira),
// fetched 2026-12-05. It takes the caller's highlighter, such as Shiki's, with
// the languages and themes that the caller loaded into it, described by the
// library's own CodeHighlighter, so that nothing it publishes imports from
// Shiki, where shadcn's makes one highlighter for the whole module, with the
// GitHub themes, the JavaScript regular expression engine and the languages
// that it lists, which it loads the first time they are used. It reads the
// grammar state from the result of codeToTokens, where shadcn's asks
// getLastGrammarState for it. A token's colors are the --shiki-light and
// --shiki-dark variables of its htmlStyle, which Shiki's dual themes document
// with defaultColor false, read by a class of the token's, as are its
// background, font style, weight and decoration, from the variables of those
// names with -bg, -font-style, -font-weight and -text-decoration after them.

/**
 * How `useHighlightedCode` highlights code: the highlighter, such as Shiki's,
 * the language and the themes.
 *
 * @template TState The state of the highlighter's grammar after some code,
 * which the library only passes on.
 *
 * @example
 * const highlighting: CodeHighlighting<GrammarState> = {
 *   highlighter,
 *   language: 'typescript',
 *   themes: { light: 'github-light', dark: 'github-dark' },
 * };
 */
export interface CodeHighlighting<TState> {
  /**
   * The highlighter, such as one made by Shiki's `createHighlighterCore` or
   * `createHighlighter`, or `undefined` while it loads.
   */
  readonly highlighter: CodeHighlighter<TState> | undefined;
  /** The code's language, or its alias, as the highlighter knows it, or `'ansi'`. */
  readonly language: string;
  /** The names of the themes, loaded into the highlighter, of the light and the dark theme. */
  readonly themes: CodeHighlightingThemes;
}

/**
 * The themes of `CodeHighlighting`: the names of a light and a dark theme,
 * loaded into its highlighter.
 *
 * @example
 * const themes: CodeHighlightingThemes = { light: 'github-light', dark: 'github-dark' };
 */
export interface CodeHighlightingThemes {
  /** The name of the theme of the light theme. */
  readonly light: string;
  /** The name of the theme of the dark theme, the one under the `dark` class. */
  readonly dark: string;
}

// The lines that were highlighted so far, of the code up to their end, with
// the grammar state after them, and what they were highlighted with.
interface HighlightedLines<TState> {
  readonly highlighter: CodeHighlighter<TState> | undefined;
  readonly language: string;
  readonly light: string;
  readonly dark: string;
  readonly text: string;
  readonly lines: readonly ReactNode[];
  readonly state: TState | undefined;
}

/**
 * The lines of some code, highlighted by a highlighter such as Shiki's, one
 * node for each line, for the `CodeBlockLine`s of a `CodeBlockContent`. A
 * token's color follows the light theme, or the dark theme under the `dark`
 * class. While the highlighter is `undefined`, or doesn't know the language,
 * the lines are the plain text. A newline at the end of the code makes no line. While the code
 * grows, such as while it streams in, only the lines that it adds are
 * highlighted, from where the lines before them left off.
 *
 * @template TState The state of the highlighter's grammar after some code,
 * which the library only passes on.
 * @param code The code.
 * @param highlighting The highlighter, the language and the themes.
 * @returns The lines.
 * @throws {Error} When `code` is not a string, or `highlighting` not an
 * object with a highlighter or `undefined`, a language and the names of two
 * themes.
 *
 * @example
 * const lines = useHighlightedCode(code, { highlighter, language: 'ts', themes });
 * <CodeBlockContent>
 *   {lines.map((line, index) => <CodeBlockLine key={index}>{line}</CodeBlockLine>)}
 * </CodeBlockContent>
 */
export function useHighlightedCode<TState>(
  code: string,
  highlighting: CodeHighlighting<TState>,
): readonly ReactNode[] {
  checkArguments(code, highlighting);
  const {
    highlighter,
    language,
    themes: { light, dark },
  } = highlighting;
  const text = code.endsWith('\n') ? code.slice(0, -1) : code;
  const usable =
    highlighter !== undefined && knowsLanguage(highlighter, language) ? highlighter : undefined;

  const [done, setDone] = useState<HighlightedLines<TState>>(() =>
    emptyLines(usable, language, light, dark),
  );
  let next = done;
  if (
    next.highlighter !== usable ||
    next.language !== language ||
    next.light !== light ||
    next.dark !== dark ||
    !text.startsWith(next.text)
  ) {
    next = emptyLines(usable, language, light, dark);
  }
  // The complete lines, those before the last newline.
  const end = text.lastIndexOf('\n') + 1;
  if (usable !== undefined && end > next.text.length) {
    const added = highlightLines(usable, text.slice(next.text.length, end - 1), {
      language,
      light,
      dark,
      state: next.state,
    });
    next = {
      ...next,
      text: text.slice(0, end),
      lines: [...next.lines, ...added.lines],
      state: added.state,
    };
  }
  if (next !== done) {
    setDone(next);
  }

  // The last line may still be written, so it is highlighted on each render.
  const tail = text.slice(end);
  return useMemo(() => {
    if (usable === undefined) {
      return text.split('\n');
    }
    const last = highlightLines(usable, tail, { language, light, dark, state: next.state });
    return [...next.lines, ...last.lines];
  }, [usable, text, tail, language, light, dark, next]);
}

function checkArguments(code: unknown, highlighting: unknown): void {
  if (typeof code !== 'string') {
    throw new Error(`'code' must be a string, got ${formatValue(code)}`);
  }
  if (typeof highlighting !== 'object' || highlighting === null) {
    throw new Error(`'highlighting' must be an object, got ${formatValue(highlighting)}`);
  }
  const highlighter: unknown = Reflect.get(highlighting, 'highlighter');
  if (highlighter !== undefined && (typeof highlighter !== 'object' || highlighter === null)) {
    throw new Error(
      `'highlighting.highlighter' must be an object or undefined, got ${formatValue(highlighter)}`,
    );
  }
  const language: unknown = Reflect.get(highlighting, 'language');
  if (typeof language !== 'string') {
    throw new Error(`'highlighting.language' must be a string, got ${formatValue(language)}`);
  }
  const themes: unknown = Reflect.get(highlighting, 'themes');
  if (typeof themes !== 'object' || themes === null) {
    throw new Error(`'highlighting.themes' must be an object, got ${formatValue(themes)}`);
  }
  for (const key of ['light', 'dark']) {
    const theme: unknown = Reflect.get(themes, key);
    if (typeof theme !== 'string') {
      throw new Error(`'highlighting.themes.${key}' must be a string, got ${formatValue(theme)}`);
    }
  }
}

function emptyLines<TState>(
  highlighter: CodeHighlighter<TState> | undefined,
  language: string,
  light: string,
  dark: string,
): HighlightedLines<TState> {
  return { highlighter, language, light, dark, text: '', lines: [], state: undefined };
}

// Whether the highlighter highlights the language: one that it loaded, or
// ANSI, which Shiki handles without loading.
function knowsLanguage<TState>(highlighter: CodeHighlighter<TState>, language: string): boolean {
  return (
    language === 'ansi' ||
    highlighter.getLoadedLanguages().includes(highlighter.resolveLangAlias(language))
  );
}

interface HighlightOptions<TState> {
  readonly language: string;
  readonly light: string;
  readonly dark: string;
  readonly state: TState | undefined;
}

interface Highlighted<TState> {
  readonly lines: readonly ReactNode[];
  readonly state: TState | undefined;
}

// The lines of some code, highlighted, and the grammar state after them, to
// continue from with the next lines. ANSI has no grammar state, so each of its
// lines is highlighted on its own, and gets the same colors whether it comes
// in one piece or streams in.
function highlightLines<TState>(
  highlighter: CodeHighlighter<TState>,
  code: string,
  { language, light, dark, state }: HighlightOptions<TState>,
): Highlighted<TState> {
  function tokenize(text: string): CodeHighlighterTokens<TState> {
    return highlighter.codeToTokens(text, {
      lang: language,
      themes: { light, dark },
      defaultColor: false,
      cssVariablePrefix: '--shiki-',
      // Left out when there is none, as an app that type-checks the source
      // with exactOptionalPropertyTypes rejects an undefined grammarState.
      ...(state === undefined ? {} : { grammarState: state }),
    });
  }
  if (language === 'ansi') {
    const tokens = code.split('\n').flatMap((line) => tokenize(line).tokens);
    return { lines: tokens.map((line) => lineOf(line)), state: undefined };
  }
  const result = tokenize(code);
  return { lines: result.tokens.map((line) => lineOf(line)), state: result.grammarState };
}

function lineOf(tokens: readonly CodeHighlighterToken[]): ReactNode {
  return tokens.map((token, index) => (
    <span
      key={index}
      style={{ ...token.htmlStyle }}
      className='bg-(--shiki-light-bg) [font-weight:var(--shiki-light-font-weight,inherit)] text-(--shiki-light) [font-style:var(--shiki-light-font-style,inherit)] [text-decoration:var(--shiki-light-text-decoration,inherit)] dark:bg-(--shiki-dark-bg) dark:[font-weight:var(--shiki-dark-font-weight,inherit)] dark:text-(--shiki-dark) dark:[font-style:var(--shiki-dark-font-style,inherit)] dark:[text-decoration:var(--shiki-dark-text-decoration,inherit)]'
    >
      {token.content}
    </span>
  ));
}
