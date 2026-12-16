export const BLANK = " ";

/** Default Solari-style character set: blank, A–Z, then 0–9. */
export const DEFAULT_CHARSET = ` ${"ABCDEFGHIJKLMNOPQRSTUVWXYZ"}1234567890`;

/**
 * Map one character onto `charset`.
 * An exact match wins, then a single-character uppercase match, then blank.
 */
export function resolveGlyph(
  char: string,
  charset: string = DEFAULT_CHARSET,
): string {
  if (char.length === 1 && charset.includes(char)) {
    return char;
  }

  if (char.length === 1) {
    const upper = char.toUpperCase();
    if (upper.length === 1 && charset.includes(upper)) {
      return upper;
    }
  }

  return BLANK;
}

export function padText(
  text: string,
  width: number,
  blank: string = BLANK,
  charset: string = DEFAULT_CHARSET,
): string {
  let padded = "";

  for (let index = 0; index < width; index += 1) {
    const source = index < text.length ? text.charAt(index) : blank;
    padded += resolveGlyph(source, charset);
  }

  return padded;
}

export function nextChar(
  char: string,
  charset: string = DEFAULT_CHARSET,
): string {
  const index = charset.indexOf(char);
  if (index === -1) {
    return charset[0] ?? BLANK;
  }
  return charset[(index + 1) % charset.length]!;
}

export function stepsToTarget(
  from: string,
  to: string,
  charset: string = DEFAULT_CHARSET,
): number {
  if (from === to) {
    return 0;
  }

  const fromIndex = charset.indexOf(from);
  const toIndex = charset.indexOf(to);

  if (fromIndex === -1 || toIndex === -1) {
    return from === to ? 0 : 1;
  }

  return (toIndex - fromIndex + charset.length) % charset.length;
}
