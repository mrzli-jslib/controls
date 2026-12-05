import { userEvent } from 'vitest/browser';

// Moves the pointer to the page's bottom right corner, away from what a test
// renders at the top. The pointer stays where an earlier test, in the same file
// or another, left it, and an element that renders under it is hovered: a
// button turns its hover color, and a tooltip or a hover card opens. A test of
// how something looks or behaves without the pointer calls this before it
// renders. It hovers a probe fixed in the corner, then removes it. The probe
// is a 16 px square, so that its center, where the pointer goes, lies 8 px
// inside the corner: on a 1 px probe at the very edge, the pointer landed on
// the page's <html> instead.
export async function movePointerAway(): Promise<void> {
  const probe = document.createElement('div');
  probe.style.position = 'fixed';
  probe.style.right = '0';
  probe.style.bottom = '0';
  probe.style.width = '16px';
  probe.style.height = '16px';
  document.body.append(probe);
  try {
    await userEvent.hover(probe);
  } finally {
    probe.remove();
  }
}
