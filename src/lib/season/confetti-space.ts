/** Keep the full label outside the storefront's 1400px content column. */
export function confettiColumns(width: number): number[] {
  const gutter = (width - 1400) / 2;
  return gutter >= 80 ? [gutter / 2, width - gutter / 2] : [];
}

export function isWhiteSurface(color: string): boolean {
  const channels = color.match(/[\d.]+/g)?.map(Number);
  if (!channels || channels.length < 3) return false;
  return channels.slice(0, 3).every((c) => c >= 245) && (channels.length < 4 || channels[3] === 1);
}