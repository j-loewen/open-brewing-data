/** Unit conversions used for normalised output fields. */

export interface Range {
  min?: number;
  max?: number;
  typical?: number;
  unit: string;
}

export function isRange(value: unknown): value is Range {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    typeof (value as Range).unit === "string" &&
    ["min", "max", "typical"].some((k) => typeof (value as Record<string, unknown>)[k] === "number")
  );
}

function round(value: number, digits = 1): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

/** Morey-style conversions. Lovibond -> SRM uses SRM = 1.3546 * L - 0.76. */
export function colorToEbc(value: number, unit: string): number {
  switch (unit) {
    case "EBC":
      return value;
    case "SRM":
      return value * 1.97;
    case "Lovi":
      return Math.max(0, 1.3546 * value - 0.76) * 1.97;
    default:
      throw new Error(`Unknown color unit: ${unit}`);
  }
}

export function colorToSrm(value: number, unit: string): number {
  return colorToEbc(value, unit) / 1.97;
}

function mapRange(range: Range, unit: string, fn: (v: number) => number, digits = 1): Range {
  const out: Range = { unit };
  for (const key of ["min", "max", "typical"] as const) {
    const v = range[key];
    if (typeof v === "number") out[key] = round(fn(v), digits);
  }
  return out;
}

export function colorRangeToEbc(range: Range): Range {
  return mapRange(range, "EBC", (v) => colorToEbc(v, range.unit));
}

export function colorRangeToSrm(range: Range): Range {
  return mapRange(range, "SRM", (v) => colorToSrm(v, range.unit));
}

/**
 * A single representative value: typical, else the midpoint of min and max,
 * else whichever limit exists.
 */
export function representative(range: Range): number {
  if (typeof range.typical === "number") return range.typical;
  if (typeof range.min === "number" && typeof range.max === "number") return round((range.min + range.max) / 2, 4);
  if (typeof range.min === "number") return range.min;
  if (typeof range.max === "number") return range.max;
  throw new Error("Range without values");
}
