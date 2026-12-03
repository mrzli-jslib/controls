// The color that a variable of the theme, such as '--border', holds, as the
// page computes it, to compare with an element's computed color.
export function themeColor(variable: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${variable})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}
