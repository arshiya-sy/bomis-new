// Reads a brand colour from theme.css, for code that needs a real colour
// value rather than a CSS variable (canvas textures, three.js materials).
// Example: brand('crimson-deep') → '#841a20'
export function brand(token) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${token}`).trim()
}
