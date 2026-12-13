import { FileCode } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { expect, userEvent, waitFor } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  CODE_BLOCK_SIZES,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  useHighlightedCode,
} from '../../src';

const CODE = `const fruits = ['apple', 'pear', 'plum'];

function colorOf(fruit: string): string {
  return fruit === 'plum' ? 'purple' : 'green';
}

console.log(fruits.map(colorOf));
`;

const THEMES = { light: 'github-light', dark: 'github-dark' } as const;

function useHighlighter(): HighlighterCore | undefined {
  const [highlighter, setHighlighter] = useState<HighlighterCore>();
  useEffect(() => {
    let cancelled = false;
    async function load(): Promise<void> {
      const created = await createHighlighterCore({
        themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
        langs: [import('shiki/langs/typescript.mjs')],
        engine: createJavaScriptRegexEngine(),
      });
      if (!cancelled) {
        setHighlighter(created);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);
  return highlighter;
}

function CopyButton({ code }: { readonly code: string }): ReactNode {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) {
      return undefined;
    }
    const timeout = setTimeout(() => {
      setCopied(false);
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [copied]);
  async function copy(): Promise<void> {
    await navigator.clipboard.writeText(code);
    setCopied(true);
  }
  return (
    <CodeBlockCopyButton
      copied={copied}
      onClick={() => {
        void copy();
      }}
    />
  );
}

function HighlightedFruits({ lineNumbers = false }: { readonly lineNumbers?: boolean }): ReactNode {
  const highlighter = useHighlighter();
  const lines = useHighlightedCode(CODE, { highlighter, language: 'typescript', themes: THEMES });
  return (
    <CodeBlock className='w-96'>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileCode />
          fruits.ts
        </CodeBlockTitle>
        <CodeBlockActions>
          <CopyButton code={CODE} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers={lineNumbers}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
      <CodeBlockFooter>TypeScript</CodeBlockFooter>
    </CodeBlock>
  );
}

const meta = preview.meta({
  title: 'Chat/Code block',
  component: CodeBlock,
  render: (args) => (
    <CodeBlock className='w-96' {...args}>
      <CodeBlockContent>{CODE}</CodeBlockContent>
      <CodeBlockActions>
        <CopyButton code={CODE} />
      </CodeBlockActions>
    </CodeBlock>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
  },
});

export const Sizes = meta.story({
  render: () => (
    <div className='flex flex-col gap-3'>
      {CODE_BLOCK_SIZES.map((size) => (
        <CodeBlock key={size} size={size} className='w-96'>
          <CodeBlockHeader>
            <CodeBlockTitle>{size}</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent>{"const fruit = 'apple';"}</CodeBlockContent>
        </CodeBlock>
      ))}
    </div>
  ),
});

export const Highlighted = meta.story({
  render: () => <HighlightedFruits />,
  play: async ({ canvas, globals }) => {
    // The color of a keyword in the theme's palette: github-light, or
    // github-dark in the dark theme.
    const color = globals.theme === 'dark' ? 'rgb(249, 117, 131)' : 'rgb(215, 58, 73)';
    await waitFor(async () => {
      await expect(canvas.getAllByText('const')[0]).toHaveStyle({ color });
    });
  },
});

export const WithLineNumbers = meta.story({ render: () => <HighlightedFruits lineNumbers /> });

export const Diff = meta.story({
  render: () => (
    <CodeBlock className='w-96'>
      <CodeBlockContent lineNumbers startLine={12}>
        <CodeBlockLine>{"const fruits = ['apple', 'pear'];"}</CodeBlockLine>
        <CodeBlockLine variant='removed'>{"const color = 'red';"}</CodeBlockLine>
        <CodeBlockLine variant='added'>{"const color = 'green';"}</CodeBlockLine>
        <CodeBlockLine variant='highlighted'>{'console.log(color);'}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  ),
});

export const Wrapped = meta.story({
  render: () => (
    <CodeBlock className='w-64'>
      <CodeBlockContent wrap>
        {
          'The days of the week are Monday, Tuesday, Wednesday, Thursday, Friday, Saturday and Sunday.'
        }
      </CodeBlockContent>
    </CodeBlock>
  ),
});

export const AnError = meta.story({
  render: () => (
    <CodeBlock variant='destructive' className='w-96'>
      <CodeBlockHeader>
        <CodeBlockTitle>Error</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>{"TypeError: 'fruit' is undefined"}</CodeBlockContent>
    </CodeBlock>
  ),
});

export const ActionsShownByTheKeyboard = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await waitFor(async () => {
      await expect(canvas.getByRole('button', { name: 'Copy' }).parentElement).toHaveStyle({
        opacity: '1',
      });
    });
  },
});
