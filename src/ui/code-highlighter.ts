// The highlighter that useHighlightedCode takes, described by the library's
// own types, which cover only the members that it calls, so that nothing the
// library publishes imports from Shiki. A Shiki highlighter, made by
// createHighlighterCore or createHighlighter, fits them, as their type test
// checks, and so does anything else with the same members that also tokenizes
// 'ansi'.

/**
 * A highlighter that `useHighlightedCode` takes, such as a Shiki highlighter
 * made by `createHighlighterCore` or `createHighlighter`, which fits it. It
 * gives the grammar's state after a piece of code with its tokens, and takes it
 * back to continue from there. It tokenizes `'ansi'` too, which need not be
 * among its loaded languages, as Shiki's does.
 *
 * @template TState The state of the highlighter's grammar after some code,
 * which the library only passes on.
 *
 * @example
 * const highlighter: CodeHighlighter<GrammarState> = await createHighlighterCore({
 *   themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
 *   langs: [import('shiki/langs/typescript.mjs')],
 *   engine: createJavaScriptRegexEngine(),
 * });
 */
export interface CodeHighlighter<TState> {
  /** The names of the languages that it loaded, without their aliases. */
  readonly getLoadedLanguages: () => readonly string[];
  /** The name of a language for an alias of it, or the name itself. */
  readonly resolveLangAlias: (language: string) => string;
  /**
   * The tokens of some code, line by line, and the grammar's state after them,
   * also for `'ansi'` when it is not among the loaded languages.
   */
  readonly codeToTokens: (
    code: string,
    options: CodeHighlighterTokensOptions<TState>,
  ) => CodeHighlighterTokens<TState>;
}

/**
 * How a `CodeHighlighter` tokenizes code: the language, the names of a light
 * and a dark theme, the tokens' colors as CSS variables only, with the prefix
 * of their names, and the grammar's state to continue from.
 *
 * @template TState The state of the highlighter's grammar after some code,
 * which the library only passes on.
 *
 * @example
 * const options: CodeHighlighterTokensOptions<GrammarState> = {
 *   lang: 'typescript',
 *   themes: { light: 'github-light', dark: 'github-dark' },
 *   defaultColor: false,
 *   cssVariablePrefix: '--shiki-',
 * };
 */
export interface CodeHighlighterTokensOptions<TState> {
  /** The language. */
  readonly lang: string;
  /** The names of the light and the dark theme. */
  readonly themes: { readonly light: string; readonly dark: string };
  /** `false`, so that a token's colors are only CSS variables, one for each theme. */
  readonly defaultColor: false;
  /** The prefix of the names of the CSS variables, followed by the theme's key. */
  readonly cssVariablePrefix: string;
  /** The grammar's state to continue from, after the code before. */
  readonly grammarState?: TState;
}

/**
 * The tokens that a `CodeHighlighter` gives for some code, line by line, and
 * the grammar's state after them.
 *
 * @template TState The state of the highlighter's grammar after some code,
 * which the library only passes on.
 *
 * @example
 * const { tokens, grammarState }: CodeHighlighterTokens<GrammarState> =
 *   highlighter.codeToTokens(code, options);
 */
export interface CodeHighlighterTokens<TState> {
  /** The lines, each a list of its tokens. */
  readonly tokens: readonly (readonly CodeHighlighterToken[])[];
  /** The grammar's state after the last line. */
  readonly grammarState?: TState;
}

/**
 * A token of a `CodeHighlighter`: its text, and its style, which holds the CSS
 * variables of its color and font in each theme.
 *
 * @example
 * const token: CodeHighlighterToken = { content: 'const', htmlStyle: { '--shiki-light': '#D73A49' } };
 */
export interface CodeHighlighterToken {
  /** The text. */
  readonly content: string;
  /** The style, such as `--shiki-light` and `--shiki-dark`. */
  readonly htmlStyle?: Readonly<Record<string, string>>;
}
