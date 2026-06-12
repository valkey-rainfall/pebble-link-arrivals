/**
 * OneBusAway Puget Sound API client.
 * Works on-watch (via pebbleproxy fetch) and in Node.js (for testing).
 */

const OBA_BASE = "https://api.pugetsound.onebusaway.org/api/where";
const SOUND_TRANSIT_AGENCY = "40";

/**
 * Fetch raw arrivals response for a stop.
 * @param {string} stopId - OBA stop ID (e.g. "40_N07")
 * @param {string} apiKey - OBA API key
 * @param {Function} fetchFn - fetch implementation (injectable for testing)
 * @returns {Promise<object>} Raw OBA response JSON
 */
export async function fetchArrivals(stopId, apiKey, fetchFn = globalThis.fetch) {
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
 * @param {number} now - Current time in ms (injectable for deterministic tests)
 * @returns {Array<{route: string, headsign: string, minutesAway: number, predicted: boolean}>}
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
      };
    })
    .filter((a) => a.minutesAway >= 0)
    .sort((a, b) => a.minutesAway - b.minutesAway);
}

/**
 * Fetch and parse arrivals for a stop (convenience wrapper).
 */
export async function getArrivals(stopId, apiKey, fetchFn = globalThis.fetch) {
  const raw = await fetchArrivals(stopId, apiKey, fetchFn);
  return parseArrivals(raw);
}
