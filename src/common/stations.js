/**
 * Sound Transit Link Light Rail station data.
 * Stop IDs are OneBusAway Puget Sound identifiers (agency 40 = Sound Transit).
 * Canonical stop IDs (without -T1/-T2 suffix) work for arrival queries.
 */

export const LINES = {
  "1": { name: "1 Line", color: "#0033A0", route_id: "40_100479" },
  "2": { name: "2 Line", color: "#D03C27", route_id: "40_2LINE" },
};

/**
 * Each station: { id, name, lines[], lat, lon }
 * Ordered south-to-north for 1 Line, west-to-east for 2 Line.
 * Using parent stop IDs (no -T1/-T2) for API queries.
 */
export const STATIONS = [
  // === 1 Line only (south segment) ===
  { id: "40_S07", name: "Federal Way Downtown", lines: ["1"], lat: 47.3159, lon: -122.3038 },
  { id: "40_S05", name: "Star Lake", lines: ["1"], lat: 47.3594, lon: -122.2974 },
  { id: "40_S03", name: "Kent Des Moines", lines: ["1"], lat: 47.3896, lon: -122.2944 },
  { id: "40_S01", name: "Angle Lake", lines: ["1"], lat: 47.4227, lon: -122.2977 },
  { id: "40_C37", name: "SeaTac/Airport", lines: ["1"], lat: 47.4454, lon: -122.2969 },
  { id: "40_C35", name: "Tukwila Int'l Blvd", lines: ["1"], lat: 47.4640, lon: -122.2880 },
  { id: "40_C29", name: "Rainier Beach", lines: ["1"], lat: 47.5224, lon: -122.2794 },
  { id: "40_C27", name: "Othello", lines: ["1"], lat: 47.5380, lon: -122.2816 },
  { id: "40_C25", name: "Columbia City", lines: ["1"], lat: 47.5597, lon: -122.2927 },
  { id: "40_C23", name: "Mount Baker", lines: ["1"], lat: 47.5766, lon: -122.2977 },
  { id: "40_C19", name: "Beacon Hill", lines: ["1"], lat: 47.5793, lon: -122.3115 },
  { id: "40_C15", name: "SODO", lines: ["1"], lat: 47.5811, lon: -122.3274 },
  { id: "40_C13", name: "Stadium", lines: ["1"], lat: 47.5911, lon: -122.3272 },

  // === Shared stations (both 1 Line and 2 Line) ===
  { id: "40_C09", name: "Int'l Dist/Chinatown", lines: ["1", "2"], lat: 47.5984, lon: -122.3280 },
  { id: "40_C07", name: "Pioneer Square", lines: ["1", "2"], lat: 47.6026, lon: -122.3312 },
  { id: "40_C05", name: "Symphony", lines: ["1", "2"], lat: 47.6078, lon: -122.3360 },
  { id: "40_C03", name: "Westlake", lines: ["1", "2"], lat: 47.6116, lon: -122.3367 },
  { id: "40_N03", name: "Capitol Hill", lines: ["1", "2"], lat: 47.6191, lon: -122.3202 },
  { id: "40_N05", name: "Univ of Washington", lines: ["1", "2"], lat: 47.6498, lon: -122.3038 },
  { id: "40_N07", name: "U District", lines: ["1", "2"], lat: 47.6603, lon: -122.3141 },
  { id: "40_N09", name: "Roosevelt", lines: ["1", "2"], lat: 47.6766, lon: -122.3160 },
  { id: "40_N11", name: "Northgate", lines: ["1", "2"], lat: 47.7030, lon: -122.3283 },
  { id: "40_N15", name: "Shoreline South/148th", lines: ["1", "2"], lat: 47.7361, lon: -122.3252 },
  { id: "40_N17", name: "Shoreline North/185th", lines: ["1", "2"], lat: 47.7641, lon: -122.3229 },
  { id: "40_N19", name: "Mountlake Terrace", lines: ["1", "2"], lat: 47.7851, lon: -122.3148 },
  { id: "40_N23", name: "Lynnwood City Center", lines: ["1", "2"], lat: 47.8156, lon: -122.2948 },

  // === 2 Line only (east segment) ===
  { id: "40_E01", name: "Judkins Park", lines: ["2"], lat: 47.5903, lon: -122.3036 },
  { id: "40_E07", name: "Mercer Island", lines: ["2"], lat: 47.5880, lon: -122.2327 },
  { id: "40_E09", name: "South Bellevue", lines: ["2"], lat: 47.5862, lon: -122.1902 },
  { id: "40_E11", name: "East Main", lines: ["2"], lat: 47.6077, lon: -122.1912 },
  { id: "40_E15", name: "Bellevue Downtown", lines: ["2"], lat: 47.6152, lon: -122.1913 },
  { id: "40_E19", name: "Wilburton", lines: ["2"], lat: 47.6179, lon: -122.1838 },
  { id: "40_E21", name: "Spring District", lines: ["2"], lat: 47.6238, lon: -122.1789 },
  { id: "40_E23", name: "BelRed", lines: ["2"], lat: 47.6244, lon: -122.1652 },
  { id: "40_E25", name: "Overlake Village", lines: ["2"], lat: 47.6362, lon: -122.1392 },
  { id: "40_E27", name: "Redmond Technology", lines: ["2"], lat: 47.6444, lon: -122.1336 },
  { id: "40_E29", name: "Marymoor Village", lines: ["2"], lat: 47.6672, lon: -122.1104 },
  { id: "40_E31", name: "Downtown Redmond", lines: ["2"], lat: 47.6715, lon: -122.1179 },
];

/**
 * Find a station by name (case-insensitive partial match).
 */
export function findStation(query) {
  const q = query.toLowerCase();
  return STATIONS.find((s) => s.name.toLowerCase().includes(q));
}

/**
 * Get all stations for a given line.
 */
export function stationsForLine(lineId) {
  return STATIONS.filter((s) => s.lines.includes(lineId));
}
