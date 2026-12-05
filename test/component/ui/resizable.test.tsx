import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../../../src/ui/resizable';

interface BoxProps {
  readonly children: ReactNode;
}

// A box of a fixed size for a group, which fills the box it is in.
function Box({ children }: BoxProps): ReactNode {
  return <div style={{ width: 300, height: 200 }}>{children}</div>;
}

describe('resizable', () => {
  describe('ResizablePanelGroup()', () => {
    it('puts its panels side by side, filling its box', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup data-testid='group'>
            <ResizablePanel defaultSize='40%' data-testid='first'>
              Folders
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel data-testid='second'>Files</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      const group = screen.getByTestId('group').element().getBoundingClientRect();
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(group.width).toBe(300);
      expect(group.height).toBe(200);
      expect(first.width).toBeCloseTo(120, 0);
      expect(first.right).toBeLessThanOrEqual(second.left);
    });

    it('puts its panels above each other when vertical', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup orientation='vertical'>
            <ResizablePanel data-testid='first'>Top</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel data-testid='second'>Bottom</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      const first = screen.getByTestId('first').element().getBoundingClientRect();
      const second = screen.getByTestId('second').element().getBoundingClientRect();
      expect(first.bottom).toBeLessThanOrEqual(second.top);
    });
  });

  describe('ResizablePanel()', () => {
    it('gives its className to the element that holds its children', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup>
            <ResizablePanel className='p-2'>
              <span>Folders</span>
            </ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      const holder = screen.getByText('Folders').element().parentElement;
      expect(holder?.classList.contains('p-2')).toBe(true);
    });
  });

  describe('ResizableHandle()', () => {
    it('is a vertical line 1 px wide between panels side by side', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup>
            <ResizablePanel>Folders</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>Files</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      const handle = screen.getByRole('separator').element().getBoundingClientRect();
      expect(handle.width).toBe(1);
      expect(handle.height).toBe(200);
    });

    it('is a horizontal line 1 px tall between panels above each other', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup orientation='vertical'>
            <ResizablePanel>Top</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>Bottom</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      const handle = screen.getByRole('separator').element().getBoundingClientRect();
      expect(handle.width).toBe(300);
      expect(handle.height).toBe(1);
    });

    interface Example {
      readonly description: string;
      readonly orientation: 'horizontal' | 'vertical';
      readonly expected: { readonly width: number; readonly height: number };
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'shows a grip 4 px wide and 24 px tall between panels side by side',
        orientation: 'horizontal',
        expected: { width: 4, height: 24 },
      },
      {
        description: 'shows a grip 24 px wide and 4 px tall between panels above each other',
        orientation: 'vertical',
        expected: { width: 24, height: 4 },
      },
    ];
    for (const { description, orientation, expected } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <Box>
            <ResizablePanelGroup orientation={orientation}>
              <ResizablePanel>One</ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel>Two</ResizablePanel>
            </ResizablePanelGroup>
          </Box>,
        );
        const grip = screen.getByRole('separator').element().firstElementChild;
        const rect = grip?.getBoundingClientRect();
        expect(rect?.width).toBe(expected.width);
        expect(rect?.height).toBe(expected.height);
      });
    }

    it('shows no grip without withHandle', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup>
            <ResizablePanel>One</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>Two</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      expect(screen.getByRole('separator').element().childElementCount).toBe(0);
    });

    it('takes a width of its caller over its own', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup>
            <ResizablePanel>One</ResizablePanel>
            <ResizableHandle className='w-1' />
            <ResizablePanel>Two</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      expect(screen.getByRole('separator').element().getBoundingClientRect().width).toBe(4);
    });

    it('takes a height of its caller over its own in a vertical group', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup orientation='vertical'>
            <ResizablePanel>One</ResizablePanel>
            <ResizableHandle className='h-1' />
            <ResizablePanel>Two</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      expect(screen.getByRole('separator').element().getBoundingClientRect().height).toBe(4);
    });

    it('resizes its panels with the arrow keys', async () => {
      const screen = await render(
        <Box>
          <ResizablePanelGroup>
            <ResizablePanel defaultSize='50%' data-testid='first'>
              One
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>Two</ResizablePanel>
          </ResizablePanelGroup>
        </Box>,
      );
      const first = screen.getByTestId('first');
      const before = first.element().getBoundingClientRect().width;
      screen.getByRole('separator').element().focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect
        .poll(() => first.element().getBoundingClientRect().width)
        .toBeGreaterThan(before);
    });
  });
});
