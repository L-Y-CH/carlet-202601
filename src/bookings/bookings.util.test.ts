import { describe, expect, it } from "bun:test";
import { excludeFromHourRange } from "./bookings.util";

describe("excludeFromHourRange", () => {
  it("should return all hours in range when nothing is excluded", () => {
    const result = excludeFromHourRange([9, 17], []);

    expect(result.size).toBe(8);
    expect(result.has(9)).toBe(true);
    expect(result.has(16)).toBe(true);
    expect(result.has(17)).toBe(false);
  });

  it("should exclude specific hours from the range", () => {
    const result = excludeFromHourRange([9, 17], [10, 12, 15]);

    expect(result.size).toBe(5);
    expect(result.has(9)).toBe(true);
    expect(result.has(10)).toBe(false);
    expect(result.has(11)).toBe(true);
    expect(result.has(12)).toBe(false);
    expect(result.has(13)).toBe(true);
    expect(result.has(14)).toBe(true);
    expect(result.has(15)).toBe(false);
    expect(result.has(16)).toBe(true);
  });

  it("should handle excluding hours outside the range", () => {
    const result = excludeFromHourRange([9, 17], [8, 18, 20]);

    expect(result.size).toBe(8);
    expect([...result].sort((a, b) => a - b)).toEqual([
      9, 10, 11, 12, 13, 14, 15, 16,
    ]);
  });

  it("should return empty set when all hours are excluded", () => {
    const result = excludeFromHourRange([9, 12], [9, 10, 11]);

    expect(result.size).toBe(0);
  });

  it("should handle single hour range", () => {
    const result = excludeFromHourRange([9, 10], []);

    expect(result.size).toBe(1);
    expect(result.has(9)).toBe(true);
  });
});
