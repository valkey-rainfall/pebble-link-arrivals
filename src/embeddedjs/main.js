/**
 * Link Arrivals — Watch-side entry point.
 * Two views: station picker (scroll with up/down, select to view)
 *            arrival list (shows next trains, auto-refreshes every 60s)
 *
 * Supports: Emery (200×228) and Gabbro (260×260 round)
 */
import {} from "piu/MC";
import Button from "pebble/button";
import { STATIONS } from "../common/stations.js";
import { getArrivals } from "../common/api.js";
import { CONFIG } from "../common/config.js";

// === Platform-aware layout ===
const isRound = screen.width === screen.height; // Gabbro is 260×260
const HEADER_H = isRound ? 48 : 40;
const ROW_H = isRound ? 38 : 32;
const ARRIVAL_ROW_H = isRound ? 40 : 35;
const SIDE_INSET = isRound ? 24 : 8; // Round displays need more side padding
const VISIBLE_ROWS = isRound ? 4 : 5;
const HEADSIGN_WIDTH = screen.width - SIDE_INSET * 2 - 55;

// === Styles ===
const headerStyle = new Style({ font: "bold 18px Gothic", color: "white", horizontal: "center" });
const stationStyle = new Style({ font: "14px Gothic", color: "white", horizontal: "center" });
const selectedStyle = new Style({ font: "bold 16px Gothic", color: "black", horizontal: "center" });
const arrivalStyle = new Style({ font: "14px Gothic", color: "white", horizontal: "left", left: SIDE_INSET });
const minutesStyle = new Style({ font: "bold 20px Gothic", color: "white", horizontal: "right", right: SIDE_INSET });
const statusStyle = new Style({ font: "14px Gothic", color: "#AAAAAA", horizontal: "center" });
const lineTagStyle = new Style({ font: "bold 12px Gothic", color: "white", horizontal: "center" });

// === Skins ===
const bgSkin = new Skin({ fill: "#1a1a2e" });
const headerSkin = new Skin({ fill: "#0033A0" });
const selectedSkin = new Skin({ fill: "#e0e0e0" });
const rowSkin = new Skin({ fill: "transparent" });
const dividerSkin = new Skin({ fill: "#2a2a4a" });
const line1Skin = new Skin({ fill: "#0033A0" });
const line2Skin = new Skin({ fill: "#D03C27" });

// === State ===
let currentView = "picker";
let selectedIndex = 0;
let arrivals = [];
let refreshTimer = null;
let loading = false;
let errorMessage = null;

// === Station Picker View ===
class PickerBehavior extends Behavior {
  onDisplaying(column) {
    this.renderStations(column);
  }

  renderStations(column) {
    column.empty();
    const start = Math.max(0, selectedIndex - Math.floor(VISIBLE_ROWS / 2));
    const end = Math.min(STATIONS.length, start + VISIBLE_ROWS);

    for (let i = start; i < end; i++) {
      const isSelected = i === selectedIndex;
      column.add(new Label(null, {
        top: 2, left: SIDE_INSET, right: SIDE_INSET, height: ROW_H,
        skin: isSelected ? selectedSkin : rowSkin,
        style: isSelected ? selectedStyle : stationStyle,
        string: STATIONS[i].name,
      }));
    }

    // Scroll position indicator
    const pos = `${selectedIndex + 1}/${STATIONS.length}`;
    column.add(new Label(null, {
      left: 0, right: 0, height: 20,
      style: statusStyle, string: pos,
    }));
  }
}

const PickerColumn = Column.template($ => ({
  left: 0, right: 0, top: HEADER_H, bottom: 0,
  Behavior: PickerBehavior,
}));

// === Arrival List View ===
class ArrivalsBehavior extends Behavior {
  onDisplaying(column) {
    this.renderArrivals(column);
  }

  renderArrivals(column) {
    column.empty();

    if (loading && arrivals.length === 0) {
      column.add(new Label(null, {
        top: 30, left: 0, right: 0, height: 30,
        style: statusStyle, string: "Loading...",
      }));
      return;
    }

    if (errorMessage) {
      column.add(new Label(null, {
        top: 30, left: 0, right: 0, height: 30,
        style: statusStyle, string: errorMessage,
      }));
      column.add(new Label(null, {
        top: 4, left: 0, right: 0, height: 24,
        style: statusStyle, string: "Press SELECT to retry",
      }));
      return;
    }

    if (arrivals.length === 0) {
      column.add(new Label(null, {
        top: 30, left: 0, right: 0, height: 30,
        style: statusStyle, string: "No upcoming trains",
      }));
      column.add(new Label(null, {
        top: 4, left: 0, right: 0, height: 24,
        style: statusStyle, string: "Service may have ended",
      }));
      return;
    }

    const maxDisplay = CONFIG.MAX_ARRIVALS_DISPLAYED;
    for (const arrival of arrivals.slice(0, maxDisplay)) {
      const mins = arrival.minutesAway === 0 ? "NOW" : `${arrival.minutesAway}m`;
      const lineSkin = arrival.route.startsWith("1") ? line1Skin : line2Skin;

      column.add(new Row(null, {
        left: 0, right: 0, height: ARRIVAL_ROW_H, skin: rowSkin,
        contents: [
          // Line color indicator
          new Content(null, {
            left: SIDE_INSET, top: 8, width: 4, height: ARRIVAL_ROW_H - 16,
            skin: lineSkin,
          }),
          // Headsign
          new Label(null, {
            left: SIDE_INSET + 10, width: HEADSIGN_WIDTH, height: ARRIVAL_ROW_H,
            style: arrivalStyle,
            string: arrival.headsign,
          }),
          // Minutes
          new Label(null, {
            right: SIDE_INSET, width: 50, height: ARRIVAL_ROW_H,
            style: minutesStyle,
            string: mins,
          }),
        ],
      }));
      column.add(new Content(null, {
        left: SIDE_INSET, right: SIDE_INSET, height: 1, skin: dividerSkin,
      }));
    }

    // Refresh indicator
    if (loading) {
      column.add(new Label(null, {
        top: 4, left: 0, right: 0, height: 20,
        style: statusStyle, string: "Updating...",
      }));
    }
  }
}

const ArrivalsColumn = Column.template($ => ({
  left: 0, right: 0, top: HEADER_H, bottom: 0,
  Behavior: ArrivalsBehavior,
}));

// === Header ===
const Header = Container.template($ => ({
  left: 0, right: 0, top: 0, height: HEADER_H, skin: headerSkin,
  contents: [
    new Label(null, {
      left: SIDE_INSET, right: SIDE_INSET, top: 0, bottom: 0,
      style: headerStyle, string: $.title,
    }),
  ],
}));

// === Application ===
class AppBehavior extends Behavior {
  onDisplaying(application) {
    this.showPicker(application);
  }

  showPicker(application) {
    currentView = "picker";
    application.empty();
    application.add(new Header({ title: "Link Arrivals" }));
    application.add(new PickerColumn());
  }

  showArrivals(application) {
    currentView = "arrivals";
    const station = STATIONS[selectedIndex];
    application.empty();
    application.add(new Header({ title: station.name }));
    application.add(new ArrivalsColumn());
    this.fetchArrivals(application);
    this.startRefreshTimer(application);
  }

  async fetchArrivals(application) {
    const station = STATIONS[selectedIndex];
    loading = true;
    errorMessage = null;
    this.refreshView(application);

    try {
      arrivals = await getArrivals(station.stopIds, CONFIG.API_KEY);
    } catch (e) {
      if (arrivals.length === 0) {
        errorMessage = "Connection error";
      }
      // If we have stale data, keep showing it (silent refresh failure)
    } finally {
      loading = false;
      this.refreshView(application);
    }
  }

  refreshView(application) {
    const col = application.last;
    if (!col || !col.behavior) return;
    if (currentView === "arrivals") {
      col.behavior.renderArrivals(col);
    } else {
      col.behavior.renderStations(col);
    }
  }

  startRefreshTimer(application) {
    this.stopRefreshTimer();
    refreshTimer = setInterval(() => {
      this.fetchArrivals(application);
    }, CONFIG.REFRESH_INTERVAL_MS);
  }

  stopRefreshTimer() {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
  }
}

const LinkApp = Application.template($ => ({
  skin: bgSkin,
  displayListLength: 4096,
  Behavior: AppBehavior,
}));

const application = new LinkApp();

// === Button Handling ===
new Button({
  types: ["select", "up", "down", "back"],
  onPush(down, type) {
    if (!down) return;

    if (currentView === "picker") {
      if (type === "up" && selectedIndex > 0) {
        selectedIndex--;
        application.behavior.refreshView(application);
      } else if (type === "down" && selectedIndex < STATIONS.length - 1) {
        selectedIndex++;
        application.behavior.refreshView(application);
      } else if (type === "select") {
        application.behavior.showArrivals(application);
      }
    } else if (currentView === "arrivals") {
      if (type === "back") {
        application.behavior.stopRefreshTimer();
        application.behavior.showPicker(application);
      } else if (type === "select") {
        application.behavior.fetchArrivals(application);
      }
    }
  },
});

export default application;
