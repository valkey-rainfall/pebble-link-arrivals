#!/usr/bin/env node
/**
 * Integration test — fetch live arrivals from OBA API.
 * Usage: node test-live.js [station-name]
 * Example: node test-live.js "Capitol Hill"
 */

import { getArrivals } from "./src/common/api.js";
import { findStation, STATIONS } from "./src/common/stations.js";

const query = process.argv[2] || "Westlake";
const station = findStation(query);

if (!station) {
  console.error(`No station found matching "${query}"`);
  console.error("Available stations:");
  STATIONS.forEach((s) => console.error(`  ${s.name}`));
  process.exit(1);
}

console.log(`\n🚊 Arrivals for ${station.name}`);
console.log(`   Lines: ${station.lines.join(", ")}`);
console.log(`   Stop IDs: ${station.stopIds.join(", ")}\n`);

try {
  const arrivals = await getArrivals(station.stopIds, "TEST");

  if (arrivals.length === 0) {
    console.log("  No upcoming arrivals (service may not be running)");
  } else {
    arrivals.slice(0, 10).forEach((a) => {
      const icon = a.predicted ? "⏱" : "📅";
      const mins = a.minutesAway === 0 ? "NOW" : `${a.minutesAway} min`;
      console.log(`  ${icon} ${a.route} → ${a.headsign} — ${mins}`);
    });
  }
  console.log("");
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
