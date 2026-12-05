/// <reference types="vite/client" />
// Loads the library's styles, so that components render in the component
// tests as they do in Storybook. Vite's client types declare the CSS import.
import '../../.storybook/preview.css';
import { beforeEach } from 'vitest';
// Registers the library's own beforeEach, which unmounts what the earlier test
// rendered, before the one below, as Vitest runs beforeEach hooks in the order
// they are registered. So an open dialog's overlay is gone before the pointer
// moves, and does not cover the probe and stop the hover.
// oxlint-disable-next-line import/no-unassigned-import
import 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

// Moves the pointer to the page's bottom right corner before each test, away
// from what a test renders at the top. The pointer stays where an earlier
// test, in the same file or another, left it, and an element that renders
// under it is hovered: a button turns its hover color, and a tooltip or a
// hover card opens. So every test starts with the pointer away. It hovers a
// probe fixed in the corner, then removes it. The probe is a 16 px square, so
// that its center, where the pointer goes, lies 8 px inside the corner: on a
// 1 px probe at the very edge, the pointer landed on the page's <html>
// instead.
beforeEach(async () => {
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
});
