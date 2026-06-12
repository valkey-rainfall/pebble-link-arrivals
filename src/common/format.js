/**
 * Display formatting utilities.
 * Pure functions — no Pebble or DOM dependencies.
 */

/**
 * Format minutes-away into a human-readable string.
 * @param {number} minutes
 * @returns {string}
 */
export function formatMinutes(minutes) {
  if (minutes <= 0) return "NOW";
  if (minutes === 1) return "1 min";
  return `${minutes} min`;
}

/**
 * Format an arrival object into a display line.
 * @param {{route: string, headsign: string, minutesAway: number, predicted: boolean}} arrival
 * @returns {{headsign: string, time: string, icon: string}}
 */
export function formatArrival(arrival) {
  return {
    headsign: truncateHeadsign(arrival.headsign, 20),
    time: formatMinutes(arrival.minutesAway),
    icon: arrival.predicted ? "⏱" : "📅",
  };
}

/**
 * Truncate headsign to fit on watch display.
 * @param {string} headsign
 * @param {number} maxLen
 * @returns {string}
 */
export function truncateHeadsign(headsign, maxLen) {
  if (headsign.length <= maxLen) return headsign;
  return headsign.slice(0, maxLen - 1) + "…";
}
