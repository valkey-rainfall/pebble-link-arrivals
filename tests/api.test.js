import { describe, it, expect, vi } from "vitest";
import { parseArrivals, fetchArrivalsForStop, getArrivals } from "../src/common/api.js";

// Minimal valid OBA response fixture
function makeObaResponse(arrivals = [], routes = []) {
  return {
    code: 200,
    currentTime: 1700000000000,
    data: {
      entry: { arrivalsAndDepartures: arrivals, stopId: "40_99610" },
      references: { routes },
    },
  };
}

const linkRoute = {
  id: "40_100479",
  agencyId: "40",
  shortName: "1 Line",
  longName: "Lynnwood - Federal Way",
  type: 0,
};

const busRoute = {
  id: "1_100259",
  agencyId: "1",
  shortName: "67",
  longName: "",
  type: 3,
};

function makeArrival(overrides = {}) {
  return {
    routeId: "40_100479",
    tripHeadsign: "Federal Way Downtown",
    tripId: "40_trip_001",
    predicted: true,
    predictedArrivalTime: 1700000300000, // 5 min from now
    scheduledArrivalTime: 1700000360000, // 6 min from now
    ...overrides,
  };
}

describe("parseArrivals", () => {
  const now = 1700000000000;

  it("parses a valid arrival", () => {
    const response = makeObaResponse([makeArrival()], [linkRoute]);
    const result = parseArrivals(response, now);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      route: "1 Line",
      headsign: "Federal Way Downtown",
      minutesAway: 5,
      predicted: true,
      tripId: "40_trip_001",
    });
  });

  it("uses scheduled time when not predicted", () => {
    const arrival = makeArrival({ predicted: false });
    const response = makeObaResponse([arrival], [linkRoute]);
    const result = parseArrivals(response, now);

    expect(result[0].minutesAway).toBe(6);
    expect(result[0].predicted).toBe(false);
  });

  it("filters out non-Sound Transit routes", () => {
    const busArrival = makeArrival({ routeId: "1_100259" });
    const response = makeObaResponse([busArrival], [busRoute]);
    const result = parseArrivals(response, now);

    expect(result).toHaveLength(0);
  });

  it("filters out past arrivals (negative minutes)", () => {
    const pastArrival = makeArrival({
      predictedArrivalTime: now - 60000, // 1 min ago
    });
    const response = makeObaResponse([pastArrival], [linkRoute]);
    const result = parseArrivals(response, now);

    expect(result).toHaveLength(0);
  });

  it("sorts by minutesAway ascending", () => {
    const arrivals = [
      makeArrival({ tripId: "t1", predictedArrivalTime: now + 600000 }), // 10 min
      makeArrival({ tripId: "t2", predictedArrivalTime: now + 120000 }), // 2 min
      makeArrival({ tripId: "t3", predictedArrivalTime: now + 360000 }), // 6 min
    ];
    const response = makeObaResponse(arrivals, [linkRoute]);
    const result = parseArrivals(response, now);

    expect(result.map((a) => a.minutesAway)).toEqual([2, 6, 10]);
  });

  it("handles empty arrivals array", () => {
    const response = makeObaResponse([], [linkRoute]);
    const result = parseArrivals(response, now);
    expect(result).toEqual([]);
  });

  it("handles null/undefined response gracefully", () => {
    expect(parseArrivals(null, now)).toEqual([]);
    expect(parseArrivals(undefined, now)).toEqual([]);
    expect(parseArrivals({}, now)).toEqual([]);
  });

  it("treats 0 minutes as NOW (not filtered out)", () => {
    const arrival = makeArrival({ predictedArrivalTime: now });
    const response = makeObaResponse([arrival], [linkRoute]);
    const result = parseArrivals(response, now);

    expect(result).toHaveLength(1);
    expect(result[0].minutesAway).toBe(0);
  });
});

describe("fetchArrivalsForStop", () => {
  it("constructs correct URL and returns parsed JSON", async () => {
    const mockResponse = { ok: true, json: () => Promise.resolve({ data: "test" }) };
    const mockFetch = vi.fn().mockResolvedValue(mockResponse);

    const result = await fetchArrivalsForStop("40_99610", "MYKEY", mockFetch);

    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.pugetsound.onebusaway.org/api/where/arrivals-and-departures-for-stop/40_99610.json?key=MYKEY&minutesAfter=60"
    );
    expect(result).toEqual({ data: "test" });
  });

  it("throws on non-OK response", async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: false, status: 404 });

    await expect(fetchArrivalsForStop("40_bad", "KEY", mockFetch)).rejects.toThrow(
      "API error: 404"
    );
  });
});

describe("getArrivals", () => {
  it("queries both stop IDs and deduplicates by tripId", async () => {
    const now = Date.now();
    const sharedTrip = makeArrival({
      tripId: "40_shared",
      predictedArrivalTime: now + 300000,
    });
    const uniqueTrip = makeArrival({
      tripId: "40_unique",
      tripHeadsign: "Lynnwood City Center",
      predictedArrivalTime: now + 480000,
    });

    const response1 = makeObaResponse([sharedTrip], [linkRoute]);
    const response2 = makeObaResponse([sharedTrip, uniqueTrip], [linkRoute]);

    const mockFetch = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(response1) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(response2) });

    const result = await getArrivals(["40_A", "40_B"], "KEY", mockFetch);

    // sharedTrip appears in both responses but should only show once
    const tripIds = result.map((a) => a.tripId);
    expect(tripIds.filter((id) => id === "40_shared")).toHaveLength(1);
    expect(tripIds).toContain("40_unique");
  });

  it("handles one platform failing gracefully", async () => {
    const now = Date.now();
    const arrival = makeArrival({ predictedArrivalTime: now + 300000 });
    const response = makeObaResponse([arrival], [linkRoute]);

    const mockFetch = vi.fn()
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(response) });

    const result = await getArrivals(["40_A", "40_B"], "KEY", mockFetch);
    expect(result.length).toBeGreaterThan(0);
  });
});
