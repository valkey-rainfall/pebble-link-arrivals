import { describe, it, expect } from "vitest";
import { STATIONS, LINES, findStation, stationsForLine } from "../src/common/stations.js";

describe("STATIONS data", () => {
  it("has 38 stations", () => {
    expect(STATIONS.length).toBe(38);
  });

  it("every station has required fields", () => {
    for (const station of STATIONS) {
      expect(station.name).toBeTruthy();
      expect(station.stopIds).toBeInstanceOf(Array);
      expect(station.stopIds.length).toBe(2);
      expect(station.lines).toBeInstanceOf(Array);
      expect(station.lines.length).toBeGreaterThan(0);
    }
  });

  it("all stop IDs start with 40_", () => {
    for (const station of STATIONS) {
      for (const id of station.stopIds) {
        expect(id).toMatch(/^40_/);
      }
    }
  });

  it("all line references are valid", () => {
    const validLines = Object.keys(LINES);
    for (const station of STATIONS) {
      for (const line of station.lines) {
        expect(validLines).toContain(line);
      }
    }
  });

  it("has no duplicate station names", () => {
    const names = STATIONS.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("findStation", () => {
  it("finds by exact name", () => {
    const result = findStation("Westlake");
    expect(result).toBeDefined();
    expect(result.name).toBe("Westlake");
  });

  it("finds by partial match (case-insensitive)", () => {
    const result = findStation("capitol");
    expect(result).toBeDefined();
    expect(result.name).toBe("Capitol Hill");
  });

  it("returns undefined for no match", () => {
    expect(findStation("Nonexistent")).toBeUndefined();
  });
});

describe("stationsForLine", () => {
  it("returns 1 Line stations including shared", () => {
    const line1 = stationsForLine("1");
    expect(line1.length).toBeGreaterThan(20);
    expect(line1.some((s) => s.name === "Federal Way Downtown")).toBe(true);
    expect(line1.some((s) => s.name === "Westlake")).toBe(true);
  });

  it("returns 2 Line stations including shared", () => {
    const line2 = stationsForLine("2");
    expect(line2.length).toBeGreaterThan(20);
    expect(line2.some((s) => s.name === "Downtown Redmond")).toBe(true);
    expect(line2.some((s) => s.name === "Westlake")).toBe(true);
  });

  it("does not include 2 Line-only stations in 1 Line results", () => {
    const line1 = stationsForLine("1");
    expect(line1.some((s) => s.name === "Bellevue Downtown")).toBe(false);
  });
});
