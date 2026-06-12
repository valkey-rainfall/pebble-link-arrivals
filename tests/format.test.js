import { describe, it, expect } from "vitest";
import { formatMinutes, formatArrival, truncateHeadsign } from "../src/common/format.js";

describe("formatMinutes", () => {
  it("returns NOW for 0", () => {
    expect(formatMinutes(0)).toBe("NOW");
  });

  it("returns NOW for negative values", () => {
    expect(formatMinutes(-1)).toBe("NOW");
  });

  it("returns '1 min' for 1", () => {
    expect(formatMinutes(1)).toBe("1 min");
  });

  it("returns 'N min' for N > 1", () => {
    expect(formatMinutes(5)).toBe("5 min");
    expect(formatMinutes(45)).toBe("45 min");
  });
});

describe("truncateHeadsign", () => {
  it("returns short strings unchanged", () => {
    expect(truncateHeadsign("Westlake", 20)).toBe("Westlake");
  });

  it("truncates long strings with ellipsis", () => {
    const result = truncateHeadsign("Federal Way Downtown", 15);
    expect(result).toBe("Federal Way Do…");
    expect(result.length).toBe(15);
  });

  it("handles exact length boundary", () => {
    expect(truncateHeadsign("12345", 5)).toBe("12345");
  });
});

describe("formatArrival", () => {
  it("formats a predicted arrival", () => {
    const result = formatArrival({
      route: "1 Line",
      headsign: "Federal Way Downtown",
      minutesAway: 5,
      predicted: true,
    });
    expect(result.icon).toBe("⏱");
    expect(result.time).toBe("5 min");
    expect(result.headsign).toBe("Federal Way Downtown");
  });

  it("formats a scheduled arrival", () => {
    const result = formatArrival({
      route: "2 Line",
      headsign: "Downtown Redmond",
      minutesAway: 0,
      predicted: false,
    });
    expect(result.icon).toBe("📅");
    expect(result.time).toBe("NOW");
  });

  it("truncates long headsigns", () => {
    const result = formatArrival({
      route: "1 Line",
      headsign: "A Very Long Destination Name Here",
      minutesAway: 3,
      predicted: true,
    });
    expect(result.headsign.length).toBeLessThanOrEqual(20);
  });
});
