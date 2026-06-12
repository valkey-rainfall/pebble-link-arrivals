/**
 * Sound Transit Link Light Rail station data.
 * Each station has two stopIds — one per platform/direction.
 * The API must be queried with platform-specific IDs (not parent IDs).
 */

export const LINES = {
  "1": { name: "1 Line", color: "#0033A0", routeId: "40_100479" },
  "2": { name: "2 Line", color: "#D03C27", routeId: "40_2LINE" },
};

/**
 * Stations ordered south-to-north (1 Line), then east (2 Line only).
 * stopIds: [platformA, platformB] — query both for arrivals in all directions.
 */
export const STATIONS = [
  // === 1 Line only (south segment) ===
  { name: "Federal Way Downtown", stopIds: ["40_S07-T1", "40_S07-T2"], lines: ["1"] },
  { name: "Star Lake", stopIds: ["40_S05-T1", "40_S05-T2"], lines: ["1"] },
  { name: "Kent Des Moines", stopIds: ["40_S03-T1", "40_S03-T2"], lines: ["1"] },
  { name: "Angle Lake", stopIds: ["40_99913", "40_99914"], lines: ["1"] },
  { name: "SeaTac/Airport", stopIds: ["40_99903", "40_99904"], lines: ["1"] },
  { name: "Tukwila Int'l Blvd", stopIds: ["40_99900", "40_99905"], lines: ["1"] },
  { name: "Rainier Beach", stopIds: ["40_55578", "40_56173"], lines: ["1"] },
  { name: "Othello", stopIds: ["40_55656", "40_56159"], lines: ["1"] },
  { name: "Columbia City", stopIds: ["40_55778", "40_56039"], lines: ["1"] },
  { name: "Mount Baker", stopIds: ["40_55860", "40_55949"], lines: ["1"] },
  { name: "Beacon Hill", stopIds: ["40_99121", "40_99240"], lines: ["1"] },
  { name: "SODO", stopIds: ["40_99111", "40_99256"], lines: ["1"] },
  { name: "Stadium", stopIds: ["40_99101", "40_99260"], lines: ["1"] },

  // === Shared (1 Line + 2 Line) ===
  { name: "Int'l Dist/Chinatown", stopIds: ["40_621", "40_623"], lines: ["1", "2"] },
  { name: "Pioneer Square", stopIds: ["40_501", "40_532"], lines: ["1", "2"] },
  { name: "Symphony", stopIds: ["40_455", "40_565"], lines: ["1", "2"] },
  { name: "Westlake", stopIds: ["40_1108", "40_1121"], lines: ["1", "2"] },
  { name: "Capitol Hill", stopIds: ["40_99603", "40_99610"], lines: ["1", "2"] },
  { name: "Univ of Washington", stopIds: ["40_99604", "40_99605"], lines: ["1", "2"] },
  { name: "U District", stopIds: ["40_990001", "40_990002"], lines: ["1", "2"] },
  { name: "Roosevelt", stopIds: ["40_990003", "40_990004"], lines: ["1", "2"] },
  { name: "Northgate", stopIds: ["40_990005", "40_990006"], lines: ["1", "2"] },
  { name: "Shoreline South/148th", stopIds: ["40_N15-T1", "40_N15-T2"], lines: ["1", "2"] },
  { name: "Shoreline North/185th", stopIds: ["40_N17-T1", "40_N17-T2"], lines: ["1", "2"] },
  { name: "Mountlake Terrace", stopIds: ["40_N19-T1", "40_N19-T2"], lines: ["1", "2"] },
  { name: "Lynnwood City Center", stopIds: ["40_N23-T1", "40_N23-T2"], lines: ["1", "2"] },

  // === 2 Line only (east segment) ===
  { name: "Judkins Park", stopIds: ["40_E01-T1", "40_E01-T2"], lines: ["2"] },
  { name: "Mercer Island", stopIds: ["40_E07-T1", "40_E07-T2"], lines: ["2"] },
  { name: "South Bellevue", stopIds: ["40_E09-T1", "40_E09-T2"], lines: ["2"] },
  { name: "East Main", stopIds: ["40_E11-T1", "40_E11-T2"], lines: ["2"] },
  { name: "Bellevue Downtown", stopIds: ["40_E15-T1", "40_E15-T2"], lines: ["2"] },
  { name: "Wilburton", stopIds: ["40_E19-T1", "40_E19-T2"], lines: ["2"] },
  { name: "Spring District", stopIds: ["40_E21-T1", "40_E21-T2"], lines: ["2"] },
  { name: "BelRed", stopIds: ["40_E23-T1", "40_E23-T2"], lines: ["2"] },
  { name: "Overlake Village", stopIds: ["40_E25-T1", "40_E25-T2"], lines: ["2"] },
  { name: "Redmond Technology", stopIds: ["40_E27-T1", "40_E27-T2"], lines: ["2"] },
  { name: "Marymoor Village", stopIds: ["40_E29-T1", "40_E29-T2"], lines: ["2"] },
  { name: "Downtown Redmond", stopIds: ["40_E31-T1", "40_E31-T2"], lines: ["2"] },
];

/** Find a station by name (case-insensitive partial match). */
export function findStation(query) {
  const q = query.toLowerCase();
  return STATIONS.find((s) => s.name.toLowerCase().includes(q));
}

/** Get all stations for a given line. */
export function stationsForLine(lineId) {
  return STATIONS.filter((s) => s.lines.includes(lineId));
}
