import type { ReactNode } from 'react';
import { createHighlighterCore, type GrammarState, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { CodeBlock, CodeBlockContent, CodeBlockLine } from '../../../src/ui/code-block';
import { type CodeHighlighting, useHighlightedCode } from '../../../src/ui/use-highlighted-code';

const THEMES = { light: 'github-light', dark: 'github-dark' } as const;

async function createTestHighlighter(): Promise<HighlighterCore> {
  return createHighlighterCore({
    themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
    langs: [import('shiki/langs/typescript.mjs')],
    engine: createJavaScriptRegexEngine(),
  });
}

interface HighlightedProps {
  readonly code: string;
  readonly highlighting: CodeHighlighting<GrammarState>;
}

function Highlighted({ code, highlighting }: HighlightedProps): ReactNode {
  const lines = useHighlightedCode(code, highlighting);
  return (
    <CodeBlock>
      <CodeBlockContent>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}

function linesOf(container: Element): readonly (string | null)[] {
  return [...container.querySelectorAll('[data-slot=code-block-line-content]')].map(
    (line) => line.textContent,
  );
}

function tokenOf(container: Element, text: string): Element | undefined {
  return [...container.querySelectorAll('[data-slot=code-block-line-content] span')].find(
    (span) => span.textContent === text,
  );
}

describe('useHighlightedCode()', () => {
  it('colors the tokens with the light theme', async () => {
    const highlighter = await createTestHighlighter();
    const screen = await render(
      <Highlighted
        code={'const fruit = "apple";\n'}
        highlighting={{ highlighter, language: 'typescript', themes: THEMES }}
      />,
    );
    expect(linesOf(screen.container)).toEqual(['const fruit = "apple";']);
    const keyword = tokenOf(screen.container, 'const');
    // github-light's keyword color, #D73A49.
    expect(keyword === undefined ? '' : getComputedStyle(keyword).color).toBe('rgb(215, 58, 73)');
  });

  it('colors the tokens with the dark theme under the dark class', async () => {
    const highlighter = await createTestHighlighter();
    const screen = await render(
      <div className='dark'>
        <Highlighted
          code='const fruit = "apple";'
          highlighting={{ highlighter, language: 'ts', themes: THEMES }}
        />
      </div>,
    );
    const keyword = tokenOf(screen.container, 'const');
    // github-dark's keyword color, #F97583.
    expect(keyword === undefined ? '' : getComputedStyle(keyword).color).toBe('rgb(249, 117, 131)');
  });

  it('gives the plain lines while the highlighter loads', async () => {
    const screen = await render(
      <Highlighted
        code={'const fruit = "apple";\nconst color = "red";'}
        highlighting={{ highlighter: undefined, language: 'typescript', themes: THEMES }}
      />,
    );
    expect(linesOf(screen.container)).toEqual(['const fruit = "apple";', 'const color = "red";']);
    expect(tokenOf(screen.container, 'const')).toBeUndefined();
  });

  it('gives the plain lines for a language that the highlighter did not load', async () => {
    const highlighter = await createTestHighlighter();
    const screen = await render(
      <Highlighted
        code='print("apple")'
        highlighting={{ highlighter, language: 'python', themes: THEMES }}
      />,
    );
    expect(linesOf(screen.container)).toEqual(['print("apple")']);
    expect(tokenOf(screen.container, 'print')).toBeUndefined();
  });

  it('highlights the code as it grows', async () => {
    const highlighter = await createTestHighlighter();
    const highlighting = { highlighter, language: 'typescript', themes: THEMES };
    const screen = await render(
      <Highlighted code={'const fruit = `apple\nand'} highlighting={highlighting} />,
    );
    await screen.rerender(
      <Highlighted code={'const fruit = `apple\nand pear`;\nconst'} highlighting={highlighting} />,
    );
    expect(linesOf(screen.container)).toEqual(['const fruit = `apple', 'and pear`;', 'const']);
    // The second line, highlighted after the first, is inside the template
    // string that the first opened.
    const inString = tokenOf(screen.container, 'and pear`');
    const string = tokenOf(screen.container, '`apple');
    expect(inString === undefined ? '' : getComputedStyle(inString).color).toBe(
      string === undefined ? 'none' : getComputedStyle(string).color,
    );
  });

  it('takes the font style of a theme', async () => {
    const highlighter = await createHighlighterCore({
      themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/one-dark-pro.mjs')],
      langs: [import('shiki/langs/typescript.mjs')],
      engine: createJavaScriptRegexEngine(),
    });
    const highlighting = {
      highlighter,
      language: 'typescript',
      themes: { light: 'github-light', dark: 'one-dark-pro' },
    };
    const screen = await render(
      <>
        <Highlighted code='// apples' highlighting={highlighting} />
        <div className='dark'>
          <Highlighted code='// pears' highlighting={highlighting} />
        </div>
      </>,
    );
    const light = tokenOf(screen.container, '// apples');
    const dark = tokenOf(screen.container, '// pears');
    // one-dark-pro's comments are italic, and github-light's are not.
    expect({
      light: light === undefined ? '' : getComputedStyle(light).fontStyle,
      dark: dark === undefined ? '' : getComputedStyle(dark).fontStyle,
    }).toEqual({ light: 'normal', dark: 'italic' });
  });

  it('highlights the code once the highlighter has loaded', async () => {
    const highlighter = await createTestHighlighter();
    const screen = await render(
      <Highlighted
        code='const fruit = "apple";'
        highlighting={{ highlighter: undefined, language: 'typescript', themes: THEMES }}
      />,
    );
    expect(tokenOf(screen.container, 'const')).toBeUndefined();
    await screen.rerender(
      <Highlighted
        code='const fruit = "apple";'
        highlighting={{ highlighter, language: 'typescript', themes: THEMES }}
      />,
    );
    const keyword = tokenOf(screen.container, 'const');
    expect(keyword === undefined ? '' : getComputedStyle(keyword).color).toBe('rgb(215, 58, 73)');
  });

  it('gives ANSI the same colors whether it comes whole or streams in', async () => {
    const highlighter = await createTestHighlighter();
    const highlighting = { highlighter, language: 'ansi', themes: THEMES };
    // The middle line has no escape of its own, so it takes no color when each
    // line is highlighted on its own.
    const code = '\u001B[31mred apples\nstill red\n\u001B[32mgreen pears\u001B[0m';
    const whole = await render(<Highlighted code={code} highlighting={highlighting} />);
    const streamed = await render(
      <Highlighted code={'\u001B[31mred apples\nstill'} highlighting={highlighting} />,
    );
    await streamed.rerender(<Highlighted code={code} highlighting={highlighting} />);
    function colorsOf(container: Element): readonly string[] {
      return ['red apples', 'still red', 'green pears'].map((text) => {
        const token = tokenOf(container, text);
        return token === undefined ? '' : getComputedStyle(token).color;
      });
    }
    const colors = colorsOf(whole.container);
    expect(new Set(colors).size).toBe(3);
    expect(colorsOf(streamed.container)).toEqual(colors);
  });

  it('takes the weight, decoration and background of a token', async () => {
    const highlighter = await createTestHighlighter();
    const screen = await render(
      <Highlighted
        code={'\u001B[1;4;41mbold apples\u001B[0m'}
        highlighting={{ highlighter, language: 'ansi', themes: THEMES }}
      />,
    );
    const token = tokenOf(screen.container, 'bold apples');
    const style = token === undefined ? undefined : getComputedStyle(token);
    expect({
      weight: style?.fontWeight,
      underlined: style?.textDecorationLine.includes('underline'),
      transparent: style?.backgroundColor === 'rgba(0, 0, 0, 0)',
    }).toEqual({ weight: '700', underlined: true, transparent: false });
  });

  describe('rejects', () => {
    interface Example {
      readonly description: string;
      readonly code: unknown;
      readonly highlighting: unknown;
      readonly message: string;
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'code that is not a string',
        code: 1,
        highlighting: { highlighter: undefined, language: 'ts', themes: THEMES },
        message: `'code' must be a string, got 1`,
      },
      {
        description: 'a highlighter that is not an object',
        code: '',
        highlighting: { highlighter: 'shiki', language: 'ts', themes: THEMES },
        message: `'highlighting.highlighter' must be an object or undefined, got "shiki"`,
      },
      {
        description: 'a language that is not a string',
        code: '',
        highlighting: { highlighter: undefined, language: undefined, themes: THEMES },
        message: `'highlighting.language' must be a string, got undefined`,
      },
      {
        description: 'a theme that is not a string',
        code: '',
        highlighting: { highlighter: undefined, language: 'ts', themes: { light: 'github-light' } },
        message: `'highlighting.themes.dark' must be a string, got undefined`,
      },
    ];
    for (const { description, code, highlighting, message } of EXAMPLES) {
      it(description, async () => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const invalidCode = code as string;
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const invalidHighlighting = highlighting as CodeHighlighting<GrammarState>;
        const call = async () => {
          await render(<Highlighted code={invalidCode} highlighting={invalidHighlighting} />);
        };
        await expect(call()).rejects.toThrow(new Error(message));
      });
    }
  });
});
