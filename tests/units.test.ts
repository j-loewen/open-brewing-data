import { describe, expect, it } from "vitest";
import { colorRangeToEbc, colorToEbc, representative } from "../tools/lib/units.ts";

describe("units", () => {
  it("converts SRM to EBC", () => {
    expect(colorToEbc(10, "SRM")).toBeCloseTo(19.7);
  });

  it("converts Lovibond to EBC close to producer-published pairs", () => {
    // Weyermann publishes 53.2-60.8 °L for 140-160 EBC (CARAMUNICH Type 3) and 8-9.9 °L for 20-25 EBC (Munich Type 2).
    expect(colorToEbc(53.2, "Lovi")).toBeGreaterThan(135);
    expect(colorToEbc(53.2, "Lovi")).toBeLessThan(145);
    expect(colorToEbc(8, "Lovi")).toBeCloseTo(19.8, 0);
  });

  it("never returns negative colour", () => {
    expect(colorToEbc(0, "Lovi")).toBe(0);
  });

  it("converts whole ranges", () => {
    expect(colorRangeToEbc({ min: 2, max: 3, unit: "SRM" })).toEqual({ min: 3.9, max: 5.9, unit: "EBC" });
  });

  it("picks a representative value", () => {
    expect(representative({ typical: 4, min: 1, max: 9, unit: "%" })).toBe(4);
    expect(representative({ min: 20, max: 25, unit: "EBC" })).toBe(22.5);
    expect(representative({ max: 4, unit: "%" })).toBe(4);
  });
});
