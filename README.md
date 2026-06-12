# Link Arrivals 🚊

Real-time Sound Transit Link Light Rail arrival times for Pebble smartwatch.

**Platforms:** Pebble Time 2 (Emery, 200×228) · Pebble Round 2 (Gabbro, 260×260)

## Features

- Real-time arrival predictions for all 38 Link stations (1 Line + 2 Line)
- Color-coded line indicators (blue = 1 Line, red = 2 Line)
- Auto-refresh every 60 seconds
- Graceful degradation: shows stale data on refresh failure, helpful error messages
- Platform-adaptive layout (round vs rectangular)

## Architecture

```
Watch (embeddedjs)          Phone (pkjs)           Internet
┌─────────────────┐        ┌──────────┐        ┌──────────────┐
│ Piu UI          │──fetch──│ proxy    │──HTTPS──│ OneBusAway   │
│ Button handler  │         │ (3 lines)│        │ Puget Sound  │
│ getArrivals()   │         └──────────┘        └──────────────┘
└─────────────────┘
```

The watch calls `fetch()` directly via `@moddable/pebbleproxy`. The phone-side code is just a transparent network relay — all logic lives on the watch or in the shared `src/common/` modules.

### Project Structure

```
src/
├── common/              # Pure JS — no Pebble deps, testable with Node.js
│   ├── api.js           # OBA API client (injectable fetch for testing)
│   ├── config.js        # Constants (API key, refresh interval)
│   ├── format.js        # Display formatting utilities
│   └── stations.js      # All 38 stations with platform stop IDs
├── embeddedjs/
│   └── main.js          # Watch UI (Piu framework)
└── pkjs/
    └── index.js         # Phone proxy (3 lines)
tests/                   # Vitest unit tests (33 tests)
test-live.js             # CLI integration test with real API
```

## Development

### Prerequisites

- Node.js 18+ (for tests and live integration testing)
- [CloudPebble](https://cloudpebble.repebble.com) (for visual testing in emulator)

### Local Testing (no watch needed)

```bash
# Install dev dependencies
npm install

# Run unit tests
npm test

# Run linter
npm run lint

# Test with live API data
node test-live.js "Capitol Hill"
node test-live.js "Westlake"
node test-live.js "Bellevue"
```

### CloudPebble (visual testing)

1. Go to [cloudpebble.repebble.com](https://cloudpebble.repebble.com)
2. Create a new Alloy project or import from this GitHub repo
3. Install the `@moddable/pebbleproxy` package: `pebble package install @moddable/pebbleproxy`
4. Build and run in the emulator (Emery or Gabbro)

### Building Locally

```bash
pebble new-project --alloy link-arrivals  # Only if starting fresh
pebble package install @moddable/pebbleproxy
pebble build
```

## Usage

| Button | Station Picker | Arrival View |
|--------|---------------|--------------|
| **Up** | Previous station | — |
| **Down** | Next station | — |
| **Select** | View arrivals | Manual refresh |
| **Back** | Exit app | Return to picker |

## API

Uses the [OneBusAway Puget Sound REST API](https://developer.onebusaway.org/api/where/methods/arrivals-and-departures-for-stop):

- Endpoint: `api.pugetsound.onebusaway.org`
- No account needed for development (`key=TEST`)
- For production: request a key from `oba_api_key@soundtransit.org`

## Stations

38 stations across both lines:

**1 Line** (Lynnwood – Federal Way): 26 stations
**2 Line** (Lynnwood – Downtown Redmond): 25 stations
13 shared stations in the downtown core + north corridor

## License

MIT
