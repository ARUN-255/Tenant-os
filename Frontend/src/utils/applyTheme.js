// applyTheme.js: sets the company color and logo as CSS variables on the page. Written by Dhubail Akmed.

export function applyTheme({ color, logoUrl } = {}) {
  const root = document.documentElement;
  if (color) root.style.setProperty("--primary-color", color);
  if (logoUrl) root.style.setProperty("--logo-url", `url("${logoUrl}")`);
}

export default applyTheme;