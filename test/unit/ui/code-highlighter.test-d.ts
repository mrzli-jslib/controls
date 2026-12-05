import type { GrammarState, HighlighterCore } from 'shiki/core';
import { describe, expectTypeOf, it } from 'vitest';

import type { CodeHighlighter } from '../../../src/ui/code-highlighter';

describe('code-highlighter', () => {
  describe('CodeHighlighter', () => {
    it("fits Shiki's highlighter", () => {
      expectTypeOf<HighlighterCore>().toExtend<CodeHighlighter<GrammarState>>();
    });
  });
});
