// The opacity that an element shows with: its own times that of each element
// around it, since an element's opacity dims all that it holds.
export function effectiveOpacity(element: Element): number {
  let opacity = 1;
  for (let current: Element | null = element; current !== null; current = current.parentElement) {
    opacity *= Number(getComputedStyle(current).opacity);
  }
  return opacity;
}
