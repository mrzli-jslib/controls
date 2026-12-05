import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '../../../src/ui/code-block';

const CODE = 'const fruit = "apple";\nconst color = "red";\n';

function styleOf(element: Element, pseudo?: string): CSSStyleDeclaration {
  return getComputedStyle(element, pseudo);
}

describe('code-block', () => {
  describe('CodeBlockContent()', () => {
    it('is a region of code that takes the focus', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockContent>{CODE}</CodeBlockContent>
        </CodeBlock>,
      );
      const content = screen.container.querySelector('pre');
      expect(content?.tabIndex).toBe(0);
      expect(content === null ? '' : styleOf(content).fontFamily).toMatch(/mono/iu);
    });

    it('splits code of a string into numbered lines with lineNumbers', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockContent lineNumbers startLine={10}>
            {CODE}
          </CodeBlockContent>
        </CodeBlock>,
      );
      const lines = screen.container.querySelectorAll('[data-slot=code-block-line]');
      expect([...lines].map((line) => line.textContent)).toEqual([
        'const fruit = "apple";',
        'const color = "red";',
      ]);
      const pre = screen.container.querySelector('pre');
      expect(pre === null ? '' : styleOf(pre).counterReset).toBe('line 9');
      const first = lines.item(0);
      expect(styleOf(first).display).toBe('grid');
      expect(styleOf(first, '::before').counterIncrement).toBe('none');
      expect(styleOf(first).counterIncrement).toBe('line 1');
    });

    it('keeps code of a string whole without lineNumbers', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockContent>{CODE}</CodeBlockContent>
        </CodeBlock>,
      );
      expect(screen.container.querySelectorAll('[data-slot=code-block-line]')).toHaveLength(0);
    });

    it('wraps long lines with wrap', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockContent wrap>{CODE}</CodeBlockContent>
        </CodeBlock>,
      );
      const pre = screen.container.querySelector('pre');
      expect(pre === null ? '' : styleOf(pre).whiteSpace).toBe('pre-wrap');
    });

    interface PaddingExample {
      readonly description: string;
      readonly size: 'default' | 'sm';
      readonly header: boolean;
      readonly footer: boolean;
      readonly expected: { readonly top: string; readonly bottom: string; readonly left: string };
    }
    const PADDING_EXAMPLES: readonly PaddingExample[] = [
      {
        description: 'has a padding of 12 px alone',
        size: 'default',
        header: false,
        footer: false,
        expected: { top: '12px', bottom: '12px', left: '12px' },
      },
      {
        description: 'has 8 px above it under a header and below it over a footer',
        size: 'default',
        header: true,
        footer: true,
        expected: { top: '8px', bottom: '8px', left: '12px' },
      },
      {
        description: 'has a padding of 8 px alone in a small block',
        size: 'sm',
        header: false,
        footer: false,
        expected: { top: '8px', bottom: '8px', left: '8px' },
      },
      {
        description: 'has 6 px above it under a header in a small block',
        size: 'sm',
        header: true,
        footer: false,
        expected: { top: '6px', bottom: '8px', left: '8px' },
      },
    ];
    for (const { description, size, header, footer, expected } of PADDING_EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <CodeBlock size={size}>
            {header ? (
              <CodeBlockHeader>
                <CodeBlockTitle>fruits.ts</CodeBlockTitle>
              </CodeBlockHeader>
            ) : undefined}
            <CodeBlockContent>{CODE}</CodeBlockContent>
            {footer ? <CodeBlockFooter>TypeScript</CodeBlockFooter> : undefined}
          </CodeBlock>,
        );
        const pre = screen.container.querySelector('pre');
        const style = pre === null ? undefined : styleOf(pre);
        expect({
          top: style?.paddingTop,
          bottom: style?.paddingBottom,
          left: style?.paddingLeft,
        }).toEqual(expected);
      });
    }

    it('takes a padding of its caller over its own', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>fruits.ts</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent className='p-0'>{CODE}</CodeBlockContent>
        </CodeBlock>,
      );
      const pre = screen.container.querySelector('pre');
      expect(pre === null ? '' : styleOf(pre).padding).toBe('0px');
    });

    it('rejects a startLine that is not an integer', async () => {
      const call = async () => {
        await render(<CodeBlockContent startLine={1.5}>{CODE}</CodeBlockContent>);
      };
      await expect(call()).rejects.toThrow(new Error(`'startLine' must be an integer, got 1.5`));
    });
  });

  describe('CodeBlock()', () => {
    it('shows a ring while its code has the focus from the keyboard', async () => {
      const screen = await render(
        <CodeBlock data-testid='block'>
          <CodeBlockContent>{CODE}</CodeBlockContent>
        </CodeBlock>,
      );
      const block = screen.getByTestId('block').element();
      const before = styleOf(block).boxShadow;
      await userEvent.tab();
      expect(document.activeElement?.tagName).toBe('PRE');
      expect(styleOf(block).boxShadow).not.toBe(before);
    });
  });

  describe('CodeBlockLine()', () => {
    it('marks an added line with a plus', async () => {
      const screen = await render(
        <CodeBlockContent>
          <CodeBlockLine variant='added'>const fruit = "pear";</CodeBlockLine>
        </CodeBlockContent>,
      );
      const line = screen.getByText('const fruit = "pear";').element().parentElement;
      expect(line === null ? '' : styleOf(line, '::after').content).toBe('"+"');
    });

    it('holds a newline when it is empty', async () => {
      const screen = await render(
        <CodeBlockContent>
          <CodeBlockLine />
        </CodeBlockContent>,
      );
      const content = screen.container.querySelector('[data-slot=code-block-line-content]');
      expect(content?.textContent).toBe('\n');
    });
  });

  describe('CodeBlockHeader()', () => {
    it('is in the muted color, and the destructive color in a destructive block', async () => {
      const screen = await render(
        <>
          <CodeBlock>
            <CodeBlockHeader>Plain</CodeBlockHeader>
          </CodeBlock>
          <CodeBlock variant='destructive'>
            <CodeBlockHeader>Failed</CodeBlockHeader>
          </CodeBlock>
        </>,
      );
      const plain = styleOf(screen.getByText('Plain').element()).color;
      const failed = styleOf(screen.getByText('Failed').element()).color;
      const destructive = styleOf(
        screen.getByText('Failed').element().parentElement ?? document.body,
      ).color;
      expect(plain).not.toBe(failed);
      expect(failed).toBe(destructive);
    });
  });

  describe('CodeBlockActions()', () => {
    it('stands over the code as a child of the block', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockContent>{CODE}</CodeBlockContent>
          <CodeBlockActions data-testid='actions' />
        </CodeBlock>,
      );
      const actions = screen.getByTestId('actions').element();
      expect(styleOf(actions).position).toBe('absolute');
      expect(styleOf(actions).opacity).toBe('0');
    });

    it('ends the row in a header', async () => {
      const screen = await render(
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockActions data-testid='actions' />
          </CodeBlockHeader>
        </CodeBlock>,
      );
      const actions = screen.getByTestId('actions').element();
      expect(styleOf(actions).position).toBe('static');
      expect(styleOf(actions).opacity).toBe('1');
    });
  });

  describe('CodeBlockCopyButton()', () => {
    it('is named Copy', async () => {
      const screen = await render(<CodeBlockCopyButton />);
      await expect.element(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    });

    it('is named Copied, and says so, while copied', async () => {
      const screen = await render(<CodeBlockCopyButton copied />);
      await expect.element(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
      const live = screen.container.querySelector('[aria-live=polite]');
      expect(live?.textContent).toBe('Copied');
    });
  });
});
