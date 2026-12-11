const charUnits = (codePoint: number): number => (codePoint > 0xff ? 1 : 0.55);

/**
 * Truncate for a fixed multi-line chip where CSS line-clamp is unreliable
 * on mini-program Text. CJK counts as 1 unit; ASCII ~0.55.
 */
export const ellipsizeDisplayText = (
  text: string,
  maxUnits: number
): string => {
  const value = text.trim();
  if (!value || maxUnits <= 0) return value;

  let total = 0;
  for (let i = 0; i < value.length; ) {
    const codePoint = value.codePointAt(i);
    if (codePoint === undefined) break;
    total += charUnits(codePoint);
    i += String.fromCodePoint(codePoint).length;
  }
  if (total <= maxUnits) return value;

  const budget = Math.max(0, maxUnits - 1);
  let used = 0;
  let cut = 0;
  for (let i = 0; i < value.length; ) {
    const codePoint = value.codePointAt(i);
    if (codePoint === undefined) break;
    const units = charUnits(codePoint);
    const { length } = String.fromCodePoint(codePoint);
    if (used + units > budget) break;
    used += units;
    cut = i + length;
    i += length;
  }

  return `${value.slice(0, cut).trimEnd()}...`;
};

/** ~2 lines in the formula banner chip at 12px. */
export const BRAND_BANNER_LABEL_MAX_UNITS = 36;
