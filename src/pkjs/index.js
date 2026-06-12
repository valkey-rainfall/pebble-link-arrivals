/**
 * Phone-side code — handles API requests on behalf of the watch.
 * Runs on the connected phone via the Pebble mobile app.
 */
import { getArrivals } from "../common/api.js";
import { CONFIG } from "../common/config.js";

Pebble.addEventListener("ready", () => {
  console.log("pkjs: Phone JS ready");
});

Pebble.addEventListener("appmessage", async (event) => {
  const stationId = event.payload.STATION_ID;
  if (!stationId) return;

  try {
    const arrivals = await getArrivals(stationId, CONFIG.API_KEY);
    const limited = arrivals.slice(0, CONFIG.MAX_ARRIVALS_DISPLAYED);

    Pebble.sendAppMessage({
      ARRIVALS_JSON: JSON.stringify(limited),
    });
  } catch (error) {
    Pebble.sendAppMessage({
      ERROR: error.message || "Failed to fetch arrivals",
    });
  }
});
