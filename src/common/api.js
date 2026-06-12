/**
 * OneBusAway Puget Sound API client.
 * Works on-watch (via pebbleproxy fetch) and in Node.js (for testing).
 */

const OBA_BASE = "https://api.pugetsound.onebusaway.org/api/where";
const SOUND_TRANSIT_AGENCY = "40";

/**
 * Fetch raw arrivals for a single stop ID.
 * @param {string} stopId - OBA platform stop ID
 * @param {string} apiKey - OBA API key
 * @param {Function} fetchFn - fetch implementation
 * @returns {Promise<object>} Raw OBA response JSON
 */
export async function fetchArrivalsForStop(stopId, apiKey, fetchFn = globalThis.fetch) {
  const url = `${OBA_BASE}/arrivals-and-departures-for-stop/${stopId}.json?key=${apiKey}&minutesAfter=60`;
  const response = await fetchFn(url);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
}

/**
 * Parse OBA response into clean arrival objects.
 * @param {object} obaResponse - Raw OBA JSON
 * @param {number} now - Current time in ms
 * @returns {Array<{route: string, headsign: string, minutesAway: number, predicted: boolean, tripId: string}>}
 */
export function parseArrivals(obaResponse, now = Date.now()) {
  const entries = obaResponse?.data?.entry?.arrivalsAndDepartures ?? [];
  const routes = obaResponse?.data?.references?.routes ?? [];
  const routeMap = Object.fromEntries(routes.map((r) => [r.id, r]));

  return entries
    .filter((entry) => {
      const route = routeMap[entry.routeId];
      return route && route.agencyId === SOUND_TRANSIT_AGENCY && route.type === 0;
    })
    .map((entry) => {
      const arrivalTime = entry.predicted
        ? entry.predictedArrivalTime
        : entry.scheduledArrivalTime;
      const minutesAway = Math.round((arrivalTime - now) / 60000);
      const route = routeMap[entry.routeId];
      return {
        route: route.shortName || route.longName,
        headsign: entry.tripHeadsign,
        minutesAway,
        predicted: entry.predicted,
        tripId: entry.tripId,
      };
    })
    .filter((a) => a.minutesAway >= 0)
    .sort((a, b) => a.minutesAway - b.minutesAway);
}

/**
 * Fetch arrivals for a station (queries both platform stop IDs, deduplicates).
 * @param {string[]} stopIds - Array of platform stop IDs for the station
 * @param {string} apiKey - OBA API key
 * @param {Function} fetchFn - fetch implementation
 * @returns {Promise<Array>} Sorted, deduplicated arrival list
 */
export async function getArrivals(stopIds, apiKey, fetchFn = globalThis.fetch) {
  const results = await Promise.all(
    stopIds.map((id) =>
      fetchArrivalsForStop(id, apiKey, fetchFn).catch(() => null)
    )
  );

  const now = Date.now();
  const allArrivals = results
    .filter(Boolean)
    .flatMap((response) => parseArrivals(response, now));

  // Deduplicate by tripId (same train appears on both platforms)
  const seen = new Set();
  return allArrivals
    .filter((a) => {
      if (seen.has(a.tripId)) return false;
      seen.add(a.tripId);
      return true;
    })
    .sort((a, b) => a.minutesAway - b.minutesAway);
}
