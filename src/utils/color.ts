/**
 * Applies an alpha opacity (0..1) to a 3-, 6-, or 8-character hex color string
 * and returns an rgba() color string safe for React Native styles.
 */
export function withAlpha(hexColor: string, opacity: number): string {
  const clamped = Math.max(0, Math.min(1, opacity));
  const trimmed = hexColor.trim();
  if (!trimmed.startsWith('#')) {
    return hexColor;
  }

  const cleaned = trimmed.slice(1);
  if (!/^[0-9a-fA-F]+$/.test(cleaned)) {
    return hexColor;
  }

  let r = 0;
  let g = 0;
  let b = 0;

  if (cleaned.length === 3) {
    r = parseInt(cleaned[0] + cleaned[0], 16);
    g = parseInt(cleaned[1] + cleaned[1], 16);
    b = parseInt(cleaned[2] + cleaned[2], 16);
  } else if (cleaned.length === 6 || cleaned.length === 8) {
    r = parseInt(cleaned.slice(0, 2), 16);
    g = parseInt(cleaned.slice(2, 4), 16);
    b = parseInt(cleaned.slice(4, 6), 16);
  } else {
    return hexColor;
  }

  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}
