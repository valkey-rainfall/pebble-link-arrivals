/**
 * Watch-side entry point (Alloy/embeddedjs).
 * Renders station picker and arrival list using Piu UI framework.
 *
 * TODO (Stage 2): Full Piu implementation
 * - Station picker with up/down scroll
 * - Arrival list with line color, headsign, minutes
 * - Auto-refresh timer
 * - Error state display
 */

import { STATIONS } from "../common/stations.js";
import { CONFIG } from "../common/config.js";

console.log(`Link Arrivals loaded. ${STATIONS.length} stations available.`);
