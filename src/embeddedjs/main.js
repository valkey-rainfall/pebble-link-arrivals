/**
 * Link Arrivals — Watch-side entry point.
 * Two views: station picker (scroll with up/down, select to view)
 *            arrival list (shows next trains, auto-refreshes)
 */
import {} from "piu/MC";
import Button from "pebble/button";
import { STATIONS } from "../common/stations.js";
import { getArrivals } from "../common/api.js";
import { CONFIG } from "../common/config.js";

// === Styles ===
const headerStyle = new Style({ font: "bold 18px Gothic", color: "white" });
const stationStyle = new Style({ font: "14px Gothic", color: "white", horizontal: "center" });
const selectedStyle = new Style({ font: "bold 16px Gothic", color: "black", horizontal: "center" });
const arrivalStyle = new Style({ font: "14px Gothic", color: "white", horizontal: "left", left: 8, right: 8 });
const minutesStyle = new Style({ font: "bold 18px Gothic", color: "white", horizontal: "right" });
const statusStyle = new Style({ font: "12px Gothic", color: "#AAAAAA", horizontal: "center" });

// === Skins ===
const bgSkin = new Skin({ fill: "#1a1a2e" });
const headerSkin = new Skin({ fill: "#0033A0" });
const selectedSkin = new Skin({ fill: "#e0e0e0" });
const rowSkin = new Skin({ fill: "transparent" });
const dividerSkin = new Skin({ fill: "#333355" });

// === State ===
let currentView = "picker"; // "picker" | "arrivals"
let selectedIndex = 0;
let arrivals = [];
let refreshTimer = null;
let loading = false;
let errorMessage = null;

// === Station Picker View ===
const VISIBLE_ROWS = 5;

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
        top: 0, left: 0, right: 0, height: 32,
        skin: isSelected ? selectedSkin : rowSkin,
        style: isSelected ? selectedStyle : stationStyle,
        string: STATIONS[i].name,
      }));
    }
  }
}

const PickerColumn = Column.template($ => ({
  left: 0, right: 0, top: 44, bottom: 0,
  Behavior: PickerBehavior,
}));

// === Arrival List View ===
class ArrivalsBehavior extends Behavior {
  onDisplaying(column) {
    this.renderArrivals(column);
  }

  renderArrivals(column) {
    column.empty();

    if (loading) {
      column.add(new Label(null, {
        top: 20, left: 0, right: 0, height: 30,
        style: statusStyle, string: "Loading...",
      }));
      return;
    }

    if (errorMessage) {
      column.add(new Label(null, {
        top: 20, left: 0, right: 0, height: 30,
        style: statusStyle, string: errorMessage,
      }));
      return;
    }

    if (arrivals.length === 0) {
      column.add(new Label(null, {
        top: 20, left: 0, right: 0, height: 30,
        style: statusStyle, string: "No upcoming trains",
      }));
      return;
    }

    for (const arrival of arrivals.slice(0, CONFIG.MAX_ARRIVALS_DISPLAYED)) {
      const mins = arrival.minutesAway === 0 ? "NOW" : `${arrival.minutesAway}m`;
      const icon = arrival.predicted ? "⏱" : "📅";
      column.add(new Row(null, {
        left: 0, right: 0, height: 34, skin: rowSkin,
        contents: [
          new Label(null, {
            left: 8, width: 140, height: 34,
            style: arrivalStyle,
            string: `${icon} ${arrival.headsign}`,
          }),
          new Label(null, {
            right: 8, width: 45, height: 34,
            style: minutesStyle,
            string: mins,
          }),
        ],
      }));
      column.add(new Content(null, {
        left: 8, right: 8, height: 1, skin: dividerSkin,
      }));
    }
  }
}

const ArrivalsColumn = Column.template($ => ({
  left: 0, right: 0, top: 44, bottom: 0,
  Behavior: ArrivalsBehavior,
}));

// === Header ===
const Header = Container.template($ => ({
  left: 0, right: 0, top: 0, height: 44, skin: headerSkin,
  contents: [
    new Label(null, {
      left: 0, right: 0, top: 0, bottom: 0,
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
      errorMessage = "Connection error";
      arrivals = [];
    } finally {
      loading = false;
      this.refreshView(application);
    }
  }

  refreshView(application) {
    if (currentView === "arrivals") {
      const col = application.last;
      if (col && col.behavior) {
        col.behavior.renderArrivals(col);
      }
    } else {
      const col = application.last;
      if (col && col.behavior) {
        col.behavior.renderStations(col);
      }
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
    if (!down) return; // Only handle press, not release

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
