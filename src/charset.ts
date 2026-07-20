export const BLANK = " ";

/** Default Solari-style character set: blank, A–Z, then 0–9. */
export const DEFAULT_CHARSET = ` ${"ABCDEFGHIJKLMNOPQRSTUVWXYZ"}1234567890`;

export function padText(
  text: string,
  width: number,
  blank: string = BLANK,
): string {
  return text.toUpperCase().padEnd(width, blank).slice(0, width);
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
