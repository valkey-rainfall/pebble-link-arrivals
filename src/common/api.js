/**
 * OneBusAway Puget Sound API client.
 * Pure data-fetching and transformation — no Pebble dependencies.
 */

const OBA_BASE = "https://api.pugetsound.onebusaway.org/api/where";
const SOUND_TRANSIT_AGENCY = "40";

/**
 * Fetch arrivals for a stop from the OBA API.
 * @param {string} stopId - OBA stop ID (e.g. "40_N07")
 * @param {string} apiKey - OBA API key
 * @param {Function} fetchFn - fetch implementation (allows injection for testing)
 * @returns {Promise<object>} Raw OBA response data
 */
export async function fetchArrivals(stopId, apiKey, fetchFn = fetch) {
  const url = `${OBA_BASE}/arrivals-and-departures-for-stop/${stopId}.json?key=${apiKey}&minutesAfter=60`;
  const response = await fetchFn(url);
  if (!response.ok) {
    throw new Error(`OBA API error: ${response.status}`);
  }
  return response.json();
}

/**
 * Transform raw OBA response into a clean arrival list.
 * @param {object} obaResponse - Raw response from fetchArrivals
 * @param {number} now - Current timestamp in ms (injectable for testing)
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
 * High-level: fetch and parse arrivals for a stop.
 * @param {string} stopId - OBA stop ID
 * @param {string} apiKey - OBA API key
 * @param {Function} fetchFn - fetch implementation
 * @returns {Promise<Array>} Sorted arrival list
 */
export async function getArrivals(stopId, apiKey, fetchFn = fetch) {
  const raw = await fetchArrivals(stopId, apiKey, fetchFn);
  return parseArrivals(raw);
}
