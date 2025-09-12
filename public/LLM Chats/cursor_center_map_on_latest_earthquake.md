# Center map on latest earthquake
_Exported on 9/12/2025 at 16:50:06 GMT+5:30 from Cursor (1.5.11)_

---

**User**

Initially, I want the map to be centered and zoomed in at the location of the latest earthquake.

---

**Cursor**

I'll scan the map component and app setup to see how the map initializes so I can hook in the "latest earthquake" center/zoom logic, then implement it.

I'll update `src/components/MapComponent.jsx` to center and zoom the map on the most recent earthquake when data loads or changes, using React Leaflet's `useMap` to adjust the view. I'll then run a quick lint check for this file.

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Simple custom marker icon
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes }) {
  const latest = useMemo(() => (earthquakes && earthquakes[0]) || null, [earthquakes]);
  const initialCenter = useMemo(() => {
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest]);
  const initialZoom = latest ? 6 : 2;

  return (
    <MapContainer center={initialCenter} zoom={initialZoom} style={{ height: "80vh", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      {latest && (
        <RecenterOnLatest lat={latest.geometry.coordinates[1]} lon={latest.geometry.coordinates[0]} zoom={6} />
      )}
      {earthquakes.map((eq) => {
        const [lon, lat, depth] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;

        return (
          <Marker key={eq.id} position={[lat, lon]} icon={earthquakeIcon}>
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

I fixed the map to initialize at the most recent earthquake and re-center when data updates, and I'm going to remove an unused variable flagged by the linter before re-running the lint check.

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Simple custom marker icon
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes }) {
  const latest = useMemo(() => (earthquakes && earthquakes[0]) || null, [earthquakes]);
  const initialCenter = useMemo(() => {
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest]);
  const initialZoom = latest ? 6 : 2;

  return (
    <MapContainer center={initialCenter} zoom={initialZoom} style={{ height: "80vh", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      {latest && (
        <RecenterOnLatest lat={latest.geometry.coordinates[1]} lon={latest.geometry.coordinates[0]} zoom={6} />
      )}
      {earthquakes.map((eq) => {
        const [lon, lat] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;

        return (
          <Marker key={eq.id} position={[lat, lon]} icon={earthquakeIcon}>
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

- Implemented: The map now initializes and auto-recenters to the latest earthquake with a zoom of 6 whenever new data arrives.
- Files touched: `src/components/MapComponent.jsx`.

How it works:
- Detects the most recent earthquake from `earthquakes[0]` (your list is already sorted newest-first).
- Sets initial `center`/`zoom` on `MapContainer`.
- Uses a small helper with `useMap` to re-center on updates.

If you want a different default zoom for the latest quake, say 7–8 for tighter focus, I can adjust that quickly.

---

**User**

Also, when user clicks on an earthquake on the side panel center and zoom the map to the location of that specific earthquake.

---

**Cursor**

I'll add a click handler on the sidebar items to set a map focus state in `App.jsx`, pass that to `MapComponent`, and update `MapComponent` to re-center to either the selected quake or the latest by default. Then I'll run lint checks on the modified files.

```javascriptreact
import React, { useEffect, useState } from "react";
import MapComponent from "./components/MapComponent";
import "./App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faTableColumns } from "@fortawesome/free-solid-svg-icons";

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);

  useEffect(() => {
    fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
    )
      .then((res) => res.json())
      .then((data) => setEarthquakes(data.features))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Compact mode: small screens or portrait
  useEffect(() => {
    const mql = window.matchMedia(
      "(max-width: 960px), (orientation: portrait)"
    );
    const update = () => {
      const compact = mql.matches;
      setIsCompact(compact);
      if (compact) {
        // Default to sidebar only in compact mode
        setShowSidebar(true);
        setShowMap(false);
      } else {
        // In wide mode, show both
        setShowSidebar(true);
        setShowMap(true);
      }
    };
    update();

    // Prefer modern addEventListener; fallback to onchange assignment
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
    } else {
      mql.onchange = update;
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", update);
      } else {
        mql.onchange = null;
      }
    };
  }, []);

  const sortedEarthquakes = [...earthquakes].sort((a, b) => {
    switch (sortOrder) {
      case "newest":
        return b.properties.time - a.properties.time;
      case "oldest":
        return a.properties.time - b.properties.time;
      case "largest":
        return b.properties.mag - a.properties.mag;
      case "smallest":
        return a.properties.mag - b.properties.mag;
      default:
        return 0;
    }
  });

  const handleToggleSidebar = () => {
    if (isCompact) {
      setShowSidebar(true);
      setShowMap(false);
    } else {
      setShowSidebar((prev) => !prev);
    }
  };

  const handleToggleMap = () => {
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    } else {
      setShowMap((prev) => !prev);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <div className="header-buttons">
          <button
            className={`icon-button ${showSidebar ? "is-on" : "is-off"}`}
            onClick={handleToggleSidebar}
            aria-pressed={showSidebar}
            aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
            title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          >
            <FontAwesomeIcon icon={faTableColumns} />
          </button>
          <button
            className={`icon-button ${showMap ? "is-on" : "is-off"}`}
            onClick={handleToggleMap}
            aria-pressed={showMap}
            aria-label={showMap ? "Hide map" : "Show map"}
            title={showMap ? "Hide map" : "Show map"}
          >
            <FontAwesomeIcon icon={faMap} />
          </button>
        </div>
      </header>

      <div className={`content ${!showSidebar ? "no-sidebar" : ""}`}>
        {showSidebar && (
          <aside className="sidebar">
            <div className="panel card">
              <h4>Earthquakes in the last 24 hours</h4>
              <div className="controls">
                <label htmlFor="sort">Sort By</label>
                <div className="select">
                  <select
                    id="sort"
                    onChange={(e) => setSortOrder(e.target.value)}
                    value={sortOrder}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="largest">Largest Magnitude First</option>
                    <option value="smallest">Smallest Magnitude First</option>
                  </select>
                </div>
              </div>
              <div className="earthquake-list">
                {sortedEarthquakes.map((eq) => (
                  <div
                    key={eq.id}
                    className="earthquake-item"
                    onClick={() => {
                      const [lon, lat] = eq.geometry.coordinates;
                      setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                      if (isCompact) {
                        setShowMap(true);
                        setShowSidebar(false);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        const [lon, lat] = eq.geometry.coordinates;
                        setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                        if (isCompact) {
                          setShowMap(true);
                          setShowSidebar(false);
                        }
                      }
                    }}
                    aria-label={`Center map on ${eq.properties.place}`}
                    title="Center map here"
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{eq.properties.mag}</strong> - {eq.properties.place}
                    <br />
                    {new Date(eq.properties.time).toLocaleString()}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {showMap && (
          <div className="map-wrapper card">
            <MapComponent earthquakes={sortedEarthquakes} focus={mapFocus} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

```

```javascriptreact
*** Begin Patch
*** Update File: c:\Projects\earthquakeVisualizer\src\components\MapComponent.jsx
@@
-function RecenterOnLatest({ lat, lon, zoom }) {
+function RecenterOnLatest({ lat, lon, zoom }) {
   const map = useMap();
   useEffect(() => {
     if (
       typeof lat === "number" &&
       typeof lon === "number" &&
       Number.isFinite(lat) &&
       Number.isFinite(lon)
     ) {
       map.setView([lat, lon], zoom, { animate: true });
     }
   }, [lat, lon, zoom, map]);
   return null;
 }
 
-function MapComponent({ earthquakes }) {
-  const latest = useMemo(() => (earthquakes && earthquakes[0]) || null, [earthquakes]);
+function MapComponent({ earthquakes, focus }) {
+  const latest = useMemo(() => (earthquakes && earthquakes[0]) || null, [earthquakes]);
   const initialCenter = useMemo(() => {
-    if (latest) {
+    if (focus && Number.isFinite(focus.lat) && Number.isFinite(focus.lon)) {
+      return [focus.lat, focus.lon];
+    }
+    if (latest) {
       const [lon, lat] = latest.geometry.coordinates;
       return [lat, lon];
     }
     return [20, 0];
-  }, [latest]);
-  const initialZoom = latest ? 6 : 2;
+  }, [latest, focus]);
+  const initialZoom = focus?.zoom ?? (latest ? 6 : 2);
 
   return (
     <MapContainer center={initialCenter} zoom={initialZoom} style={{ height: "80vh", width: "100%" }}>
       <TileLayer
         url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
         attribution="&copy; OpenStreetMap contributors"
       />
-      {latest && (
-        <RecenterOnLatest lat={latest.geometry.coordinates[1]} lon={latest.geometry.coordinates[0]} zoom={6} />
-      )}
+      {focus ? (
+        <RecenterOnLatest lat={focus.lat} lon={focus.lon} zoom={focus.zoom ?? 6} />
+      ) : latest ? (
+        <RecenterOnLatest lat={latest.geometry.coordinates[1]} lon={latest.geometry.coordinates[0]} zoom={6} />
+      ) : null}
       {earthquakes.map((eq) => {
         const [lon, lat] = eq.geometry.coordinates;
         const { mag, place, time, url } = eq.properties;
 
         return (
*** End Patch
```

Let me reopen the map component to align my edits properly and then update it to accept the new focus prop and recenter accordingly.

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Simple custom marker icon
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes, focus }) {
  const latest = useMemo(
    () => (earthquakes && earthquakes[0]) || null,
    [earthquakes]
  );
  const initialCenter = useMemo(() => {
    if (focus && Number.isFinite(focus.lat) && Number.isFinite(focus.lon)) {
      return [focus.lat, focus.lon];
    }
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest, focus]);
  const initialZoom = focus?.zoom ?? (latest ? 6 : 2);

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      style={{ height: "80vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      {focus ? (
        <RecenterOnLatest lat={focus.lat} lon={focus.lon} zoom={focus.zoom ?? 6} />
      ) : latest ? (
        <RecenterOnLatest
          lat={latest.geometry.coordinates[1]}
          lon={latest.geometry.coordinates[0]}
          zoom={6}
        />
      ) : null}
      {earthquakes.map((eq) => {
        const [lon, lat] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;

        return (
          <Marker key={eq.id} position={[lat, lon]} icon={earthquakeIcon}>
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

- Added click-to-center: Clicking an item in the sidebar now centers and zooms the map to that earthquake (zoom 6). Works with keyboard via Enter/Space and switches to map view automatically on compact layouts.
- Updated: `App.jsx` (added `mapFocus` state, click/key handlers, passed `focus` to map), `MapComponent.jsx` (accepts `focus`, recenters via `useMap`).

Want a visual highlight for the selected marker too? I can add a distinct icon or open its popup when selected.

---

**User**

Yes, add a distinct icon for the selected marker and also highlight the earrthquake in the side panel

---

**Cursor**

I'll update the map to use a distinct icon for the selected marker and add a selected highlight style to the sidebar items, then run a lint check on the modified files.

I'll add a selected state style to the sidebar and update the map to use a larger icon for the selected marker. Then I'll run a lint check on the changed files.

```javascriptreact
import React, { useEffect, useState } from "react";
import MapComponent from "./components/MapComponent";
import "./App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faTableColumns } from "@fortawesome/free-solid-svg-icons";

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);

  useEffect(() => {
    fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
    )
      .then((res) => res.json())
      .then((data) => setEarthquakes(data.features))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Compact mode: small screens or portrait
  useEffect(() => {
    const mql = window.matchMedia(
      "(max-width: 960px), (orientation: portrait)"
    );
    const update = () => {
      const compact = mql.matches;
      setIsCompact(compact);
      if (compact) {
        // Default to sidebar only in compact mode
        setShowSidebar(true);
        setShowMap(false);
      } else {
        // In wide mode, show both
        setShowSidebar(true);
        setShowMap(true);
      }
    };
    update();

    // Prefer modern addEventListener; fallback to onchange assignment
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
    } else {
      mql.onchange = update;
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", update);
      } else {
        mql.onchange = null;
      }
    };
  }, []);

  const sortedEarthquakes = [...earthquakes].sort((a, b) => {
    switch (sortOrder) {
      case "newest":
        return b.properties.time - a.properties.time;
      case "oldest":
        return a.properties.time - b.properties.time;
      case "largest":
        return b.properties.mag - a.properties.mag;
      case "smallest":
        return a.properties.mag - b.properties.mag;
      default:
        return 0;
    }
  });

  const handleToggleSidebar = () => {
    if (isCompact) {
      setShowSidebar(true);
      setShowMap(false);
    } else {
      setShowSidebar((prev) => !prev);
    }
  };

  const handleToggleMap = () => {
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    } else {
      setShowMap((prev) => !prev);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <div className="header-buttons">
          <button
            className={`icon-button ${showSidebar ? "is-on" : "is-off"}`}
            onClick={handleToggleSidebar}
            aria-pressed={showSidebar}
            aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
            title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          >
            <FontAwesomeIcon icon={faTableColumns} />
          </button>
          <button
            className={`icon-button ${showMap ? "is-on" : "is-off"}`}
            onClick={handleToggleMap}
            aria-pressed={showMap}
            aria-label={showMap ? "Hide map" : "Show map"}
            title={showMap ? "Hide map" : "Show map"}
          >
            <FontAwesomeIcon icon={faMap} />
          </button>
        </div>
      </header>

      <div className={`content ${!showSidebar ? "no-sidebar" : ""}`}>
        {showSidebar && (
          <aside className="sidebar">
            <div className="panel card">
              <h4>Earthquakes in the last 24 hours</h4>
              <div className="controls">
                <label htmlFor="sort">Sort By</label>
                <div className="select">
                  <select
                    id="sort"
                    onChange={(e) => setSortOrder(e.target.value)}
                    value={sortOrder}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="largest">Largest Magnitude First</option>
                    <option value="smallest">Smallest Magnitude First</option>
                  </select>
                </div>
              </div>
              <div className="earthquake-list">
                {sortedEarthquakes.map((eq) => (
                  <div
                    key={eq.id}
                    className={`earthquake-item ${mapFocus?.id === eq.id ? "is-selected" : ""}`}
                    onClick={() => {
                      const [lon, lat] = eq.geometry.coordinates;
                      setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                      if (isCompact) {
                        setShowMap(true);
                        setShowSidebar(false);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        const [lon, lat] = eq.geometry.coordinates;
                        setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                        if (isCompact) {
                          setShowMap(true);
                          setShowSidebar(false);
                        }
                      }
                    }}
                    aria-label={`Center map on ${eq.properties.place}`}
                    title="Center map here"
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{eq.properties.mag}</strong> - {eq.properties.place}
                    <br />
                    {new Date(eq.properties.time).toLocaleString()}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {showMap && (
          <div className="map-wrapper card">
            <MapComponent earthquakes={sortedEarthquakes} focus={mapFocus} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

```

```css
/* Global adjustments specific to the app layout */
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-6);
  background: linear-gradient(180deg, #0f1a3a 0%, #0c1530 100%);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.app-header h1 {
  font-size: var(--text-xl);
}

.header-buttons {
  display: flex;
  gap: var(--space-3);
}

/* Icon buttons */
.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-height);
  height: var(--control-height);
  border-radius: var(--control-radius);
  background: linear-gradient(180deg, #e7f7ff 0%, #c8eeff 100%);
  color: #0c4070;
  box-shadow: var(--shadow-sm);
  transition: transform 120ms ease, box-shadow 120ms ease, background 150ms ease, color 120ms ease;
}

.icon-button.is-on {
  background: linear-gradient(180deg, #e7f7ff 0%, #c8eeff 100%);
  color: #0c4070;
}

.icon-button.is-off {
  background: linear-gradient(180deg, #152142 0%, #0f1a3a 100%);
  color: var(--color-text-muted);
  border: 1px solid var(--color-border);
}

.icon-button:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.icon-button:active {
  transform: translateY(0);
  box-shadow: var(--shadow-sm);
}

.icon-button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.content {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: var(--space-6);
  padding: var(--space-6);
  flex: 1;
}

/* Full width map when sidebar hidden */
.content.no-sidebar {
  grid-template-columns: 1fr;
}

.sidebar {
  position: sticky;
  top: 72px;
  align-self: start;
  max-height: calc(100vh - 96px);
  overflow: hidden;
}

.sidebar .panel {
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}

.sidebar h2,
.sidebar h3,
.sidebar h4 {
  margin-bottom: var(--space-3);
}

.controls {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
}

.controls label {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.select {
  position: relative;
}

.select select {
  width: 100%;
  height: var(--control-height);
  padding: 0 var(--control-padding-x);
  padding-right: calc(var(--control-padding-x) + 18px);
  background: #0f1732;
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--control-radius);
  box-shadow: var(--shadow-sm) inset;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  font-size: var(--text-md);
  line-height: 1;
}

/* Custom arrow */
.select::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 12px;
  width: 0;
  height: 0;
  pointer-events: none;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid var(--color-text-muted);
  transform: translateY(-25%);
}

.select select:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(76, 201, 240, 0.15), var(--shadow-sm) inset;
}

.earthquake-list {
  margin-top: var(--space-4);
  overflow: auto;
  max-height: calc(100vh - 220px);
  padding-right: 4px;
}

.earthquake-item {
  padding: 10px 12px;
  border-bottom: 1px solid var(--color-border);
}

.earthquake-item strong {
  color: var(--color-primary);
}

.earthquake-item.is-selected {
  background: rgba(76, 201, 240, 0.08);
  border-left: 3px solid var(--color-primary);
}

.map-wrapper {
  height: 80vh;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--color-border);
}

.leaflet-container {
  height: 100%;
  width: 100%;
}

/* Responsive */
@media (max-width: 960px) {
  .content {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
    max-height: none;
  }

  .earthquake-list {
    max-height: none;
  }
}
```

I'll update the map markers to use a larger icon when the selected earthquake matches the focused one, and I've already added a selected style to the sidebar items. Then I'll run a linter check on the modified files.

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Marker icons
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

const earthquakeIconSelected = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [36, 36],
  iconAnchor: [18, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes, focus }) {
  const latest = useMemo(
    () => (earthquakes && earthquakes[0]) || null,
    [earthquakes]
  );
  const initialCenter = useMemo(() => {
    if (focus && Number.isFinite(focus.lat) && Number.isFinite(focus.lon)) {
      return [focus.lat, focus.lon];
    }
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest, focus]);
  const initialZoom = focus?.zoom ?? (latest ? 6 : 2);

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      style={{ height: "80vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      {focus ? (
        <RecenterOnLatest
          lat={focus.lat}
          lon={focus.lon}
          zoom={focus.zoom ?? 6}
        />
      ) : latest ? (
        <RecenterOnLatest
          lat={latest.geometry.coordinates[1]}
          lon={latest.geometry.coordinates[0]}
          zoom={6}
        />
      ) : null}
      {earthquakes.map((eq) => {
        const [lon, lat] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;
        const isSelected = focus?.id === eq.id;

        return (
          <Marker
            key={eq.id}
            position={[lat, lon]}
            icon={isSelected ? earthquakeIconSelected : earthquakeIcon}
          >
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

- Sidebar highlight: The clicked earthquake row now gets a selected style (`.earthquake-item.is-selected`) with a left border and subtle background.
- Selected marker: The corresponding map marker uses a larger icon to stand out when selected.
- Files updated: `src/App.jsx`, `src/App.css`, `src/components/MapComponent.jsx`.

Want me to also auto-open the selected marker’s popup and scroll the sidebar to the selected item?

---

**User**

initially, let the latest earthquake be selected both on the sidepanel and in the map

---

**Cursor**

I'll add logic in `src/App.jsx` to automatically set `mapFocus` to the latest earthquake the first time data loads, so it appears selected in both the sidebar and on the map. Then I'll run a quick lint check.

```javascriptreact
import React, { useEffect, useState } from "react";
import MapComponent from "./components/MapComponent";
import "./App.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faTableColumns } from "@fortawesome/free-solid-svg-icons";

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);

  useEffect(() => {
    fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
    )
      .then((res) => res.json())
      .then((data) => setEarthquakes(data.features))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Select the latest earthquake initially (only once)
  useEffect(() => {
    if (!mapFocus && earthquakes.length > 0) {
      const latest = earthquakes.reduce((acc, curr) =>
        (acc?.properties?.time || 0) > (curr?.properties?.time || 0) ? acc : curr
      );
      if (latest) {
        const [lon, lat] = latest.geometry.coordinates;
        setMapFocus({ lat, lon, zoom: 6, id: latest.id });
      }
    }
  }, [earthquakes, mapFocus]);

  // Compact mode: small screens or portrait
  useEffect(() => {
    const mql = window.matchMedia(
      "(max-width: 960px), (orientation: portrait)"
    );
    const update = () => {
      const compact = mql.matches;
      setIsCompact(compact);
      if (compact) {
        // Default to sidebar only in compact mode
        setShowSidebar(true);
        setShowMap(false);
      } else {
        // In wide mode, show both
        setShowSidebar(true);
        setShowMap(true);
      }
    };
    update();

    // Prefer modern addEventListener; fallback to onchange assignment
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
    } else {
      mql.onchange = update;
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", update);
      } else {
        mql.onchange = null;
      }
    };
  }, []);

  const sortedEarthquakes = [...earthquakes].sort((a, b) => {
    switch (sortOrder) {
      case "newest":
        return b.properties.time - a.properties.time;
      case "oldest":
        return a.properties.time - b.properties.time;
      case "largest":
        return b.properties.mag - a.properties.mag;
      case "smallest":
        return a.properties.mag - b.properties.mag;
      default:
        return 0;
    }
  });

  const handleToggleSidebar = () => {
    if (isCompact) {
      setShowSidebar(true);
      setShowMap(false);
    } else {
      setShowSidebar((prev) => !prev);
    }
  };

  const handleToggleMap = () => {
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    } else {
      setShowMap((prev) => !prev);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <div className="header-buttons">
          <button
            className={`icon-button ${showSidebar ? "is-on" : "is-off"}`}
            onClick={handleToggleSidebar}
            aria-pressed={showSidebar}
            aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
            title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          >
            <FontAwesomeIcon icon={faTableColumns} />
          </button>
          <button
            className={`icon-button ${showMap ? "is-on" : "is-off"}`}
            onClick={handleToggleMap}
            aria-pressed={showMap}
            aria-label={showMap ? "Hide map" : "Show map"}
            title={showMap ? "Hide map" : "Show map"}
          >
            <FontAwesomeIcon icon={faMap} />
          </button>
        </div>
      </header>

      <div className={`content ${!showSidebar ? "no-sidebar" : ""}`}>
        {showSidebar && (
          <aside className="sidebar">
            <div className="panel card">
              <h4>Earthquakes in the last 24 hours</h4>
              <div className="controls">
                <label htmlFor="sort">Sort By</label>
                <div className="select">
                  <select
                    id="sort"
                    onChange={(e) => setSortOrder(e.target.value)}
                    value={sortOrder}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="largest">Largest Magnitude First</option>
                    <option value="smallest">Smallest Magnitude First</option>
                  </select>
                </div>
              </div>
              <div className="earthquake-list">
                {sortedEarthquakes.map((eq) => (
                  <div
                    key={eq.id}
                    className={`earthquake-item ${
                      mapFocus?.id === eq.id ? "is-selected" : ""
                    }`}
                    onClick={() => {
                      const [lon, lat] = eq.geometry.coordinates;
                      setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                      if (isCompact) {
                        setShowMap(true);
                        setShowSidebar(false);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        const [lon, lat] = eq.geometry.coordinates;
                        setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                        if (isCompact) {
                          setShowMap(true);
                          setShowSidebar(false);
                        }
                      }
                    }}
                    aria-label={`Center map on ${eq.properties.place}`}
                    title="Center map here"
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{eq.properties.mag}</strong> - {eq.properties.place}
                    <br />
                    {new Date(eq.properties.time).toLocaleString()}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {showMap && (
          <div className="map-wrapper card">
            <MapComponent earthquakes={sortedEarthquakes} focus={mapFocus} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

```

- Added initial selection: On first data load, the newest earthquake is auto-selected and centered on the map; the sidebar row shows as selected and the marker uses the selected icon.
- File updated: `src/App.jsx`.

If you prefer the initially selected zoom to be tighter/looser, I can tweak the initial `zoom` value.

---

**User**

Can we make the Select menu when open, displaying the various sort options to look more modern? It looks fine when the select menu is not open. 

---

**Cursor**

I'll add a custom, accessible dropdown component to replace the native select so the open menu can be fully styled, then wire it into `App.jsx` and add modern styles in `App.css`.

Creating a custom, accessible dropdown component and integrating it. Then I’ll update styles and run lint checks.

```javascriptreact
import React, { useEffect, useMemo, useRef, useState } from "react";

function useOnClickOutside(ref, handler) {
  useEffect(() => {
    function listener(event) {
      if (!ref.current || ref.current.contains(event.target)) return;
      handler(event);
    }
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener, { passive: true });
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

const OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "largest", label: "Largest Magnitude First" },
  { value: "smallest", label: "Smallest Magnitude First" },
];

export default function SortSelect({ value, onChange, id = "sort" }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);

  const selectedIndex = useMemo(
    () => Math.max(0, OPTIONS.findIndex((o) => o.value === value)),
    [value]
  );

  useEffect(() => {
    if (open) setActiveIndex(selectedIndex);
  }, [open, selectedIndex]);

  useOnClickOutside(wrapperRef, () => setOpen(false));

  function commitSelection(index) {
    const opt = OPTIONS[index];
    if (!opt) return;
    onChange?.(opt.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setOpen(true);
        setActiveIndex(selectedIndex);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % OPTIONS.length);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + OPTIONS.length) % OPTIONS.length);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(OPTIONS.length - 1);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      commitSelection(activeIndex);
    }
  }

  useEffect(() => {
    if (open) {
      const el = listRef.current?.querySelector('[role="option"].is-active');
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);

  return (
    <div className="select custom-select" ref={wrapperRef}>
      <button
        id={id}
        ref={buttonRef}
        type="button"
        className={`select-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
      >
        <span>{OPTIONS[selectedIndex]?.label}</span>
        <svg className="chevron" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>
        </svg>
      </button>

      {open && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          aria-labelledby={id}
          tabIndex={-1}
          ref={listRef}
          className="select-menu"
          onKeyDown={handleKeyDown}
        >
          {OPTIONS.map((opt, i) => {
            const isSelected = opt.value === value;
            const isActive = i === activeIndex;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                className={`select-option ${isSelected ? "is-selected" : ""} ${isActive ? "is-active" : ""}`}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => commitSelection(i)}
              >
                <span className="label">{opt.label}</span>
                {isSelected && (
                  <svg className="check" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
```

```javascriptreact
import React, { useEffect, useState } from "react";
import MapComponent from "./components/MapComponent";
import "./App.css";
import SortSelect from "./components/SortSelect.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faTableColumns } from "@fortawesome/free-solid-svg-icons";

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);

  useEffect(() => {
    fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
    )
      .then((res) => res.json())
      .then((data) => setEarthquakes(data.features))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Select the latest earthquake initially (only once)
  useEffect(() => {
    if (!mapFocus && earthquakes.length > 0) {
      const latest = earthquakes.reduce((acc, curr) =>
        (acc?.properties?.time || 0) > (curr?.properties?.time || 0)
          ? acc
          : curr
      );
      if (latest) {
        const [lon, lat] = latest.geometry.coordinates;
        setMapFocus({ lat, lon, zoom: 6, id: latest.id });
      }
    }
  }, [earthquakes, mapFocus]);

  // Compact mode: small screens or portrait
  useEffect(() => {
    const mql = window.matchMedia(
      "(max-width: 960px), (orientation: portrait)"
    );
    const update = () => {
      const compact = mql.matches;
      setIsCompact(compact);
      if (compact) {
        // Default to sidebar only in compact mode
        setShowSidebar(true);
        setShowMap(false);
      } else {
        // In wide mode, show both
        setShowSidebar(true);
        setShowMap(true);
      }
    };
    update();

    // Prefer modern addEventListener; fallback to onchange assignment
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
    } else {
      mql.onchange = update;
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", update);
      } else {
        mql.onchange = null;
      }
    };
  }, []);

  const sortedEarthquakes = [...earthquakes].sort((a, b) => {
    switch (sortOrder) {
      case "newest":
        return b.properties.time - a.properties.time;
      case "oldest":
        return a.properties.time - b.properties.time;
      case "largest":
        return b.properties.mag - a.properties.mag;
      case "smallest":
        return a.properties.mag - b.properties.mag;
      default:
        return 0;
    }
  });

  const handleToggleSidebar = () => {
    if (isCompact) {
      setShowSidebar(true);
      setShowMap(false);
    } else {
      setShowSidebar((prev) => !prev);
    }
  };

  const handleToggleMap = () => {
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    } else {
      setShowMap((prev) => !prev);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <div className="header-buttons">
          <button
            className={`icon-button ${showSidebar ? "is-on" : "is-off"}`}
            onClick={handleToggleSidebar}
            aria-pressed={showSidebar}
            aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
            title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          >
            <FontAwesomeIcon icon={faTableColumns} />
          </button>
          <button
            className={`icon-button ${showMap ? "is-on" : "is-off"}`}
            onClick={handleToggleMap}
            aria-pressed={showMap}
            aria-label={showMap ? "Hide map" : "Show map"}
            title={showMap ? "Hide map" : "Show map"}
          >
            <FontAwesomeIcon icon={faMap} />
          </button>
        </div>
      </header>

      <div className={`content ${!showSidebar ? "no-sidebar" : ""}`}>
        {showSidebar && (
          <aside className="sidebar">
            <div className="panel card">
              <h4>Earthquakes in the last 24 hours</h4>
              <div className="controls">
                <label htmlFor="sort">Sort By</label>
                <SortSelect value={sortOrder} onChange={setSortOrder} id="sort" />
              </div>
              <div className="earthquake-list">
                {sortedEarthquakes.map((eq) => (
                  <div
                    key={eq.id}
                    className={`earthquake-item ${
                      mapFocus?.id === eq.id ? "is-selected" : ""
                    }`}
                    onClick={() => {
                      const [lon, lat] = eq.geometry.coordinates;
                      setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                      if (isCompact) {
                        setShowMap(true);
                        setShowSidebar(false);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        const [lon, lat] = eq.geometry.coordinates;
                        setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                        if (isCompact) {
                          setShowMap(true);
                          setShowSidebar(false);
                        }
                      }
                    }}
                    aria-label={`Center map on ${eq.properties.place}`}
                    title="Center map here"
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{eq.properties.mag}</strong> - {eq.properties.place}
                    <br />
                    {new Date(eq.properties.time).toLocaleString()}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {showMap && (
          <div className="map-wrapper card">
            <MapComponent earthquakes={sortedEarthquakes} focus={mapFocus} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

```

```css
/* Global adjustments specific to the app layout */
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) var(--space-6);
  background: linear-gradient(180deg, #0f1a3a 0%, #0c1530 100%);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.app-header h1 {
  font-size: var(--text-xl);
}

.header-buttons {
  display: flex;
  gap: var(--space-3);
}

/* Icon buttons */
.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-height);
  height: var(--control-height);
  border-radius: var(--control-radius);
  background: linear-gradient(180deg, #e7f7ff 0%, #c8eeff 100%);
  color: #0c4070;
  box-shadow: var(--shadow-sm);
  transition: transform 120ms ease, box-shadow 120ms ease, background 150ms ease, color 120ms ease;
}

.icon-button.is-on {
  background: linear-gradient(180deg, #e7f7ff 0%, #c8eeff 100%);
  color: #0c4070;
}

.icon-button.is-off {
  background: linear-gradient(180deg, #152142 0%, #0f1a3a 100%);
  color: var(--color-text-muted);
  border: 1px solid var(--color-border);
}

.icon-button:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.icon-button:active {
  transform: translateY(0);
  box-shadow: var(--shadow-sm);
}

.icon-button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.content {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: var(--space-6);
  padding: var(--space-6);
  flex: 1;
}

/* Full width map when sidebar hidden */
.content.no-sidebar {
  grid-template-columns: 1fr;
}

.sidebar {
  position: sticky;
  top: 72px;
  align-self: start;
  max-height: calc(100vh - 96px);
  overflow: hidden;
}

.sidebar .panel {
  padding: var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}

.sidebar h2,
.sidebar h3,
.sidebar h4 {
  margin-bottom: var(--space-3);
}

.controls {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
}

.controls label {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.select {
  position: relative;
}

.select select {
  width: 100%;
  height: var(--control-height);
  padding: 0 var(--control-padding-x);
  padding-right: calc(var(--control-padding-x) + 18px);
  background: #0f1732;
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--control-radius);
  box-shadow: var(--shadow-sm) inset;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  font-size: var(--text-md);
  line-height: 1;
}

/* Custom arrow */
.select::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 12px;
  width: 0;
  height: 0;
  pointer-events: none;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid var(--color-text-muted);
  transform: translateY(-25%);
}

.select select:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(76, 201, 240, 0.15), var(--shadow-sm) inset;
}

/* Custom select (open state) */
.custom-select {
  position: relative;
}

.select-trigger {
  width: 100%;
  height: var(--control-height);
  padding: 0 var(--control-padding-x);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #0f1732;
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--control-radius);
  box-shadow: var(--shadow-sm) inset;
}

.select-trigger.is-open {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(76, 201, 240, 0.15), var(--shadow-sm) inset;
}

.select-trigger .chevron {
  opacity: 0.8;
}

.select-menu {
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #0f1732;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  padding: 6px;
  max-height: 280px;
  overflow: auto;
}

.select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.select-option:hover,
.select-option.is-active {
  background: rgba(76, 201, 240, 0.08);
}

.select-option.is-selected .label {
  color: var(--color-primary);
}

.earthquake-list {
  margin-top: var(--space-4);
  overflow: auto;
  max-height: calc(100vh - 220px);
  padding-right: 4px;
}

.earthquake-item {
  padding: 10px 12px;
  border-bottom: 1px solid var(--color-border);
}

.earthquake-item strong {
  color: var(--color-primary);
}

.earthquake-item.is-selected {
  background: rgba(76, 201, 240, 0.08);
  border-left: 3px solid var(--color-primary);
}

.map-wrapper {
  height: 80vh;
  border-radius: var(--radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--color-border);
}

.leaflet-container {
  height: 100%;
  width: 100%;
}

/* Responsive */
@media (max-width: 960px) {
  .content {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
    max-height: none;
  }

  .earthquake-list {
    max-height: none;
  }
}
```

- Replaced native select with a custom accessible dropdown for full styling control when open.
- Files updated: `src/components/SortSelect.jsx` (new), `src/App.jsx` (integrated component), `src/App.css` (modern dropdown styles).
- Keyboard support: Arrow keys, Home/End, Enter/Space, and Escape. Click-outside closes the menu.

Want me to add a subtle open/close animation or a compact mode style for small screens?

---

**User**

Can we toggle the zIndexOffset of the marker for the currently selected earthquake?

---

**Cursor**

I'll update the map markers to raise the selected marker above others using a higher zIndexOffset, then run a quick lint check.

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Marker icons
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

const earthquakeIconSelected = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/5690/5690026.png ",
  iconSize: [36, 36],
  iconAnchor: [18, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes, focus }) {
  const latest = useMemo(
    () => (earthquakes && earthquakes[0]) || null,
    [earthquakes]
  );
  const initialCenter = useMemo(() => {
    if (focus && Number.isFinite(focus.lat) && Number.isFinite(focus.lon)) {
      return [focus.lat, focus.lon];
    }
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest, focus]);
  const initialZoom = focus?.zoom ?? (latest ? 6 : 2);

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      style={{ height: "80vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
      {focus ? (
        <RecenterOnLatest
          lat={focus.lat}
          lon={focus.lon}
          zoom={focus.zoom ?? 6}
        />
      ) : latest ? (
        <RecenterOnLatest
          lat={latest.geometry.coordinates[1]}
          lon={latest.geometry.coordinates[0]}
          zoom={6}
        />
      ) : null}
      {earthquakes.map((eq) => {
        const [lon, lat] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;
        const isSelected = focus?.id === eq.id;

        return (
          <Marker
            key={eq.id}
            position={[lat, lon]}
            icon={isSelected ? earthquakeIconSelected : earthquakeIcon}
            zIndexOffset={isSelected ? 1000 : 0}
          >
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

- Selected marker now renders above others using a higher zIndexOffset.
- File updated: `src/components/MapComponent.jsx`.

If you want non-selected markers slightly lowered too (e.g., -100), I can adjust their offset for more contrast.

---

**User**

Will using React's context Provider make the code more readable or will it be an overkill?

---

**Cursor**

### Short answer
- For this app’s current size, a Context Provider would be overkill.
- Prop drilling is shallow (App → Map/Sidebar), and only a couple props are shared.

### When Context would help
- You add more consumers (e.g., header filters, detail panel, map controls).
- You need to share `earthquakes`, `sortOrder`, `mapFocus`, and setters across multiple, deeper components.
- You begin passing the same props through 3+ levels.

### Suggested approach now
- Keep it as-is for readability.
- If growth continues, introduce a small `EarthquakeContext` for:
  - `earthquakes`, `setEarthquakes`
  - `sortOrder`, `setSortOrder`
  - `mapFocus`, `setMapFocus`

This avoids premature abstraction while leaving a clear path to scale.

---

**User**

Write me a README.md for the project and update the existing README.md.

---

**Cursor**

I'll open the current README to tailor the new content, then replace it with a comprehensive, project-specific one.

```markdown
# Earthquake Visualizer

An interactive web app that visualizes recent earthquakes on a world map using the USGS GeoJSON feed. Built with React + Vite, Leaflet, and React Leaflet.

## Features

- Latest quake auto-centered and selected on load
- Click an earthquake in the sidebar to center/zoom the map
- Selected marker uses a distinct icon and higher z-index
- Sidebar item highlighting for the selected earthquake
- Custom, fully styled and accessible Sort dropdown (keyboard-friendly)
- Sorting by: newest, oldest, largest magnitude, smallest magnitude

## Tech Stack

- React 19, Vite 7
- Leaflet 1.9, React Leaflet 5
- Font Awesome (icons)
- ESLint 9

## Data Source

- USGS Earthquake Hazards Program feed: `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson`

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the dev server:

   ```bash
   npm run dev
   ```

3. Open the app:

   - Vite will print a local URL (typically `http://localhost:5173`).

## Available Scripts

- `npm run dev` – Start the Vite dev server
- `npm run build` – Build for production
- `npm run preview` – Preview the production build locally
- `npm run lint` – Run ESLint

## Project Structure

```
src/
  components/
    MapComponent.jsx      # Map, markers, and recentering logic
    SortSelect.jsx        # Custom accessible sort dropdown
  App.jsx                 # Layout, data fetch, sorting, selection state
  App.css                 # App-wide styles and dropdown styling
  main.jsx                # App bootstrap
```

## Key Behaviors

- Initial center: the newest earthquake (by `properties.time`) is selected and centered.
- Selection: clicking a sidebar item sets focus (`lat`, `lon`, `zoom`, `id`) and recenters the map.
- Marker styling: selected marker uses a larger icon and `zIndexOffset` to appear above others.
- Accessibility: custom dropdown supports Arrow Up/Down, Home/End, Enter/Space, Escape; click-outside closes.

## Accessibility Notes

- Sidebar items are keyboard-focusable and activatable via Enter/Space.
- The custom dropdown uses `aria-haspopup=listbox`, `aria-expanded`, and `role=listbox/option` semantics.

## Troubleshooting

- Empty map or no markers: check the network tab for USGS feed availability.
- Marker icons not showing: ensure external icon URLs are reachable.
- Dev server port conflicts: set a different port with `vite --port 3000` or update `package.json`.

## Future Enhancements

- Auto-open popup on selected marker and scroll selected sidebar item into view
- Time-range filters (past hour/day/week), magnitude filters
- Persistent user preferences (sort, view mode)

## License

This project is provided as-is for educational/demo purposes.

```

- Rewrote `README.md` with project overview, features, tech stack, setup, scripts, structure, key behaviors, accessibility notes, troubleshooting, and future enhancements.
- It now reflects current app functionality (latest quake selection, custom dropdown, marker highlighting).

---

**User**

When coompletely zoomed out it seems the leaflet map repeats the world map 4 times visually? How can we prevent this?

---

**Cursor**

I'll update the map to stop horizontal world wrapping by adding max bounds to the map and disabling tile wrapping, then check for lint issues.

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Marker icons
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

const earthquakeIconSelected = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/5690/5690026.png ",
  iconSize: [36, 36],
  iconAnchor: [18, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes, focus }) {
  const latest = useMemo(
    () => (earthquakes && earthquakes[0]) || null,
    [earthquakes]
  );
  const initialCenter = useMemo(() => {
    if (focus && Number.isFinite(focus.lat) && Number.isFinite(focus.lon)) {
      return [focus.lat, focus.lon];
    }
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest, focus]);
  const initialZoom = focus?.zoom ?? (latest ? 6 : 2);

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      minZoom={2}
      maxBounds={[[-90, -180], [90, 180]]}
      maxBoundsViscosity={1.0}
      worldCopyJump={false}
      style={{ height: "80vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
        noWrap={true}
        bounds={[[-90, -180], [90, 180]]}
      />
      {focus ? (
        <RecenterOnLatest
          lat={focus.lat}
          lon={focus.lon}
          zoom={focus.zoom ?? 6}
        />
      ) : latest ? (
        <RecenterOnLatest
          lat={latest.geometry.coordinates[1]}
          lon={latest.geometry.coordinates[0]}
          zoom={6}
        />
      ) : null}
      {earthquakes.map((eq) => {
        const [lon, lat] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;
        const isSelected = focus?.id === eq.id;

        return (
          <Marker
            key={eq.id}
            position={[lat, lon]}
            icon={isSelected ? earthquakeIconSelected : earthquakeIcon}
            zIndexOffset={isSelected ? 1000 : 0}
          >
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

- Prevented wraparound: Disabled horizontal world wrapping and set strict bounds.
- Changes in `src/components/MapComponent.jsx`:
  - Added `maxBounds`, `maxBoundsViscosity`, `worldCopyJump={false}`, `minZoom={2}` to `MapContainer`.
  - Added `noWrap` and `bounds` to `TileLayer`.

If you'd prefer free panning but without repeated tiles, we can keep `noWrap` on the `TileLayer` and remove `maxBounds` to allow drifting past lon ±180 without duplications.

---

**User**

 If a user clicks a marker on the map, toggle the color of the marker to show it is selected, and show that earthquake selected in the sidepanel list, scroll the list so the selected earthquake appears on top of the list visually.

---

**Cursor**

I'll add an `onSelect` callback to the map markers so clicking a marker toggles selection and syncs with the sidebar. I'll then add scroll-to-top behavior in the sidebar when selection changes.

```javascriptreact
*** Begin Patch
*** Update File: c:\Projects\earthquakeVisualizer\src\App.jsx
@@
-import React, { useEffect, useState } from "react";
+import React, { useEffect, useRef, useState } from "react";
@@
   const [isCompact, setIsCompact] = useState(false);
   const [mapFocus, setMapFocus] = useState(null);
+  const listRef = useRef(null);
@@
   const sortedEarthquakes = [...earthquakes].sort((a, b) => {
@@
   const handleToggleMap = () => {
@@
   };
+
+  const handleMapSelect = (focus) => {
+    // Toggle selection if same id is clicked again
+    if (focus && mapFocus?.id === focus.id) {
+      setMapFocus(null);
+      return;
+    }
+    setMapFocus(focus);
+  };
+
+  // When selection changes, scroll the list so the selected item sits at the top
+  useEffect(() => {
+    if (!mapFocus || !listRef.current) return;
+    const container = listRef.current;
+    const el = container.querySelector(`[data-eqid="${mapFocus.id}"]`);
+    if (el) {
+      const top = el.offsetTop - 4; // small padding
+      container.scrollTo({ top, behavior: "smooth" });
+    }
+  }, [mapFocus, sortedEarthquakes]);
@@
-              <div className="earthquake-list">
+              <div className="earthquake-list" ref={listRef}>
                 {sortedEarthquakes.map((eq) => (
                   <div
                     key={eq.id}
-                    className={`earthquake-item ${mapFocus?.id === eq.id ? "is-selected" : ""}`}
+                    className={`earthquake-item ${mapFocus?.id === eq.id ? "is-selected" : ""}`}
+                    data-eqid={eq.id}
                     onClick={() => {
                       const [lon, lat] = eq.geometry.coordinates;
                       setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                       if (isCompact) {
                         setShowMap(true);
                         setShowSidebar(false);
                       }
                     }}
                     role="button"
                     tabIndex={0}
                     onKeyDown={(e) => {
                       if (e.key === "Enter" || e.key === " ") {
                         const [lon, lat] = eq.geometry.coordinates;
                         setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                         if (isCompact) {
                           setShowMap(true);
                           setShowSidebar(false);
                         }
                       }
                     }}
                     aria-label={`Center map on ${eq.properties.place}`}
                     title="Center map here"
                     style={{ cursor: "pointer" }}
                   >
@@
-            <MapComponent earthquakes={sortedEarthquakes} focus={mapFocus} />
+            <MapComponent earthquakes={sortedEarthquakes} focus={mapFocus} onSelect={handleMapSelect} />
           </div>
         )}
*** End Patch
```

I’m going to update the sidebar list to scroll the selected earthquake into view and wire marker clicks to toggle selection via a new callback from the map to the app state. Then I’ll run a quick lint check.

```javascriptreact
import React, { useEffect, useRef, useState } from "react";
import MapComponent from "./components/MapComponent";
import "./App.css";
import SortSelect from "./components/SortSelect.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faTableColumns } from "@fortawesome/free-solid-svg-icons";

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
    )
      .then((res) => res.json())
      .then((data) => setEarthquakes(data.features))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Select the latest earthquake initially (only once)
  useEffect(() => {
    if (!mapFocus && earthquakes.length > 0) {
      const latest = earthquakes.reduce((acc, curr) =>
        (acc?.properties?.time || 0) > (curr?.properties?.time || 0)
          ? acc
          : curr
      );
      if (latest) {
        const [lon, lat] = latest.geometry.coordinates;
        setMapFocus({ lat, lon, zoom: 6, id: latest.id });
      }
    }
  }, [earthquakes, mapFocus]);

  // Compact mode: small screens or portrait
  useEffect(() => {
    const mql = window.matchMedia(
      "(max-width: 960px), (orientation: portrait)"
    );
    const update = () => {
      const compact = mql.matches;
      setIsCompact(compact);
      if (compact) {
        // Default to sidebar only in compact mode
        setShowSidebar(true);
        setShowMap(false);
      } else {
        // In wide mode, show both
        setShowSidebar(true);
        setShowMap(true);
      }
    };
    update();

    // Prefer modern addEventListener; fallback to onchange assignment
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
    } else {
      mql.onchange = update;
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", update);
      } else {
        mql.onchange = null;
      }
    };
  }, []);

  const sortedEarthquakes = [...earthquakes].sort((a, b) => {
    switch (sortOrder) {
      case "newest":
        return b.properties.time - a.properties.time;
      case "oldest":
        return a.properties.time - b.properties.time;
      case "largest":
        return b.properties.mag - a.properties.mag;
      case "smallest":
        return a.properties.mag - b.properties.mag;
      default:
        return 0;
    }
  });

  const handleToggleSidebar = () => {
    if (isCompact) {
      setShowSidebar(true);
      setShowMap(false);
    } else {
      setShowSidebar((prev) => !prev);
    }
  };

  const handleToggleMap = () => {
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    } else {
      setShowMap((prev) => !prev);
    }
  };

  const handleMapSelect = (focus) => {
    if (focus && mapFocus?.id === focus.id) {
      setMapFocus(null);
      return;
    }
    setMapFocus(focus);
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    }
  };

  // Ensure selected item is scrolled to the top of the list
  useEffect(() => {
    if (!mapFocus || !listRef.current) return;
    const container = listRef.current;
    const el = container.querySelector(`[data-eqid="${mapFocus.id}"]`);
    if (el) {
      const top = el.offsetTop - 4;
      container.scrollTo({ top, behavior: "smooth" });
    }
  }, [mapFocus, sortedEarthquakes]);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <div className="header-buttons">
          <button
            className={`icon-button ${showSidebar ? "is-on" : "is-off"}`}
            onClick={handleToggleSidebar}
            aria-pressed={showSidebar}
            aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
            title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          >
            <FontAwesomeIcon icon={faTableColumns} />
          </button>
          <button
            className={`icon-button ${showMap ? "is-on" : "is-off"}`}
            onClick={handleToggleMap}
            aria-pressed={showMap}
            aria-label={showMap ? "Hide map" : "Show map"}
            title={showMap ? "Hide map" : "Show map"}
          >
            <FontAwesomeIcon icon={faMap} />
          </button>
        </div>
      </header>

      <div className={`content ${!showSidebar ? "no-sidebar" : ""}`}>
        {showSidebar && (
          <aside className="sidebar">
            <div className="panel card">
              <h4>Earthquakes in the last 24 hours</h4>
              <div className="controls">
                <label htmlFor="sort">Sort By</label>
                <SortSelect
                  value={sortOrder}
                  onChange={setSortOrder}
                  id="sort"
                />
              </div>
              <div className="earthquake-list" ref={listRef}>
                {sortedEarthquakes.map((eq) => (
                  <div
                    key={eq.id}
                    className={`earthquake-item ${
                      mapFocus?.id === eq.id ? "is-selected" : ""
                    }`}
                    data-eqid={eq.id}
                    onClick={() => {
                      const [lon, lat] = eq.geometry.coordinates;
                      setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                      if (isCompact) {
                        setShowMap(true);
                        setShowSidebar(false);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        const [lon, lat] = eq.geometry.coordinates;
                        setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                        if (isCompact) {
                          setShowMap(true);
                          setShowSidebar(false);
                        }
                      }
                    }}
                    aria-label={`Center map on ${eq.properties.place}`}
                    title="Center map here"
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{eq.properties.mag}</strong> - {eq.properties.place}
                    <br />
                    {new Date(eq.properties.time).toLocaleString()}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {showMap && (
          <div className="map-wrapper card">
            <MapComponent
              earthquakes={sortedEarthquakes}
              focus={mapFocus}
              onSelect={handleMapSelect}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

```

```javascriptreact
import React from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useMemo } from "react";
import L from "leaflet";

// Marker icons
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

const earthquakeIconSelected = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/5690/5690026.png ",
  iconSize: [36, 36],
  iconAnchor: [18, 41],
});

function RecenterOnLatest({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (
      typeof lat === "number" &&
      typeof lon === "number" &&
      Number.isFinite(lat) &&
      Number.isFinite(lon)
    ) {
      map.setView([lat, lon], zoom, { animate: true });
    }
  }, [lat, lon, zoom, map]);
  return null;
}

function MapComponent({ earthquakes, focus, onSelect }) {
  const latest = useMemo(
    () => (earthquakes && earthquakes[0]) || null,
    [earthquakes]
  );
  const initialCenter = useMemo(() => {
    if (focus && Number.isFinite(focus.lat) && Number.isFinite(focus.lon)) {
      return [focus.lat, focus.lon];
    }
    if (latest) {
      const [lon, lat] = latest.geometry.coordinates;
      return [lat, lon];
    }
    return [20, 0];
  }, [latest, focus]);
  const initialZoom = focus?.zoom ?? (latest ? 6 : 2);

  return (
    <MapContainer
      center={initialCenter}
      zoom={initialZoom}
      minZoom={2}
      maxBounds={[
        [-90, -180],
        [90, 180],
      ]}
      maxBoundsViscosity={0.1}
      worldCopyJump={false}
      style={{ height: "80vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
        noWrap={true}
        bounds={[
          [-90, -180],
          [90, 180],
        ]}
      />
      {focus ? (
        <RecenterOnLatest
          lat={focus.lat}
          lon={focus.lon}
          zoom={focus.zoom ?? 6}
        />
      ) : latest ? (
        <RecenterOnLatest
          lat={latest.geometry.coordinates[1]}
          lon={latest.geometry.coordinates[0]}
          zoom={6}
        />
      ) : null}
      {earthquakes.map((eq) => {
        const [lon, lat] = eq.geometry.coordinates;
        const { mag, place, time, url } = eq.properties;
        const isSelected = focus?.id === eq.id;

        return (
          <Marker
            key={eq.id}
            position={[lat, lon]}
            icon={isSelected ? earthquakeIconSelected : earthquakeIcon}
            zIndexOffset={isSelected ? 1000 : 0}
            eventHandlers={{
              click: () =>
                onSelect?.({ lat, lon, zoom: 6, id: eq.id }),
            }}
          >
            <Popup>
              <strong>Magnitude:</strong> {mag} <br />
              <strong>Location:</strong> {place} <br />
              <strong>Time:</strong> {new Date(time).toLocaleString()} <br />
              <a href={url} target="_blank" rel="noopener noreferrer">
                More Info
              </a>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default MapComponent;

```

- Clicking a map marker now selects/deselects it, updates the sidebar selection, and recenters the map.
- The sidebar list scrolls smoothly so the selected earthquake appears at the top.
- Files updated: `src/App.jsx`, `src/components/MapComponent.jsx`.

Want me to also auto-open the popup for the selected marker?

---

**User**

It seems, the const top value works on screens with width 960px or greater but not on smaller screens.

---

**Cursor**

I'll update the scroll behavior to account for compact screens: if the list isn't scrollable, I'll scroll the window to the selected item with a header offset; otherwise, I'll scroll the list container. Then I'll run a linter check.

```javascriptreact
import React, { useEffect, useRef, useState } from "react";
import MapComponent from "./components/MapComponent";
import "./App.css";
import SortSelect from "./components/SortSelect.jsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMap, faTableColumns } from "@fortawesome/free-solid-svg-icons";

function App() {
  const [earthquakes, setEarthquakes] = useState([]);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMap, setShowMap] = useState(true);
  const [isCompact, setIsCompact] = useState(false);
  const [mapFocus, setMapFocus] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    fetch(
      "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson"
    )
      .then((res) => res.json())
      .then((data) => setEarthquakes(data.features))
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Select the latest earthquake initially (only once)
  useEffect(() => {
    if (!mapFocus && earthquakes.length > 0) {
      const latest = earthquakes.reduce((acc, curr) =>
        (acc?.properties?.time || 0) > (curr?.properties?.time || 0)
          ? acc
          : curr
      );
      if (latest) {
        const [lon, lat] = latest.geometry.coordinates;
        setMapFocus({ lat, lon, zoom: 6, id: latest.id });
      }
    }
  }, [earthquakes, mapFocus]);

  // Compact mode: small screens or portrait
  useEffect(() => {
    const mql = window.matchMedia(
      "(max-width: 960px), (orientation: portrait)"
    );
    const update = () => {
      const compact = mql.matches;
      setIsCompact(compact);
      if (compact) {
        // Default to sidebar only in compact mode
        setShowSidebar(true);
        setShowMap(false);
      } else {
        // In wide mode, show both
        setShowSidebar(true);
        setShowMap(true);
      }
    };
    update();

    // Prefer modern addEventListener; fallback to onchange assignment
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
    } else {
      mql.onchange = update;
    }

    return () => {
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", update);
      } else {
        mql.onchange = null;
      }
    };
  }, []);

  const sortedEarthquakes = [...earthquakes].sort((a, b) => {
    switch (sortOrder) {
      case "newest":
        return b.properties.time - a.properties.time;
      case "oldest":
        return a.properties.time - b.properties.time;
      case "largest":
        return b.properties.mag - a.properties.mag;
      case "smallest":
        return a.properties.mag - b.properties.mag;
      default:
        return 0;
    }
  });

  const handleToggleSidebar = () => {
    if (isCompact) {
      setShowSidebar(true);
      setShowMap(false);
    } else {
      setShowSidebar((prev) => !prev);
    }
  };

  const handleToggleMap = () => {
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    } else {
      setShowMap((prev) => !prev);
    }
  };

  const handleMapSelect = (focus) => {
    if (focus && mapFocus?.id === focus.id) {
      setMapFocus(null);
      return;
    }
    setMapFocus(focus);
    if (isCompact) {
      setShowMap(true);
      setShowSidebar(false);
    }
  };

  // Ensure selected item is scrolled to the top of the list
  useEffect(() => {
    if (!mapFocus) return;
    const container = listRef.current;
    const el = (container || document).querySelector(
      `[data-eqid="${mapFocus.id}"]`
    );
    if (!el) return;

    // If sidebar list is scrollable, scroll within it; otherwise scroll the window
    const isScrollable = !!container && container.scrollHeight > container.clientHeight;
    if (isScrollable) {
      const top = el.offsetTop - 8;
      container.scrollTo({ top, behavior: "smooth" });
    } else {
      const header = document.querySelector(".app-header");
      const headerHeight = header ? header.offsetHeight : 0;
      const y = el.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [mapFocus, sortedEarthquakes]);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Earthquake Visualizer</h1>
        <div className="header-buttons">
          <button
            className={`icon-button ${showSidebar ? "is-on" : "is-off"}`}
            onClick={handleToggleSidebar}
            aria-pressed={showSidebar}
            aria-label={showSidebar ? "Hide sidebar" : "Show sidebar"}
            title={showSidebar ? "Hide sidebar" : "Show sidebar"}
          >
            <FontAwesomeIcon icon={faTableColumns} />
          </button>
          <button
            className={`icon-button ${showMap ? "is-on" : "is-off"}`}
            onClick={handleToggleMap}
            aria-pressed={showMap}
            aria-label={showMap ? "Hide map" : "Show map"}
            title={showMap ? "Hide map" : "Show map"}
          >
            <FontAwesomeIcon icon={faMap} />
          </button>
        </div>
      </header>

      <div className={`content ${!showSidebar ? "no-sidebar" : ""}`}>
        {showSidebar && (
          <aside className="sidebar">
            <div className="panel card">
              <h4>Earthquakes in the last 24 hours</h4>
              <div className="controls">
                <label htmlFor="sort">Sort By</label>
                <SortSelect
                  value={sortOrder}
                  onChange={setSortOrder}
                  id="sort"
                />
              </div>
              <div className="earthquake-list" ref={listRef}>
                {sortedEarthquakes.map((eq) => (
                  <div
                    key={eq.id}
                    className={`earthquake-item ${
                      mapFocus?.id === eq.id ? "is-selected" : ""
                    }`}
                    data-eqid={eq.id}
                    onClick={() => {
                      const [lon, lat] = eq.geometry.coordinates;
                      setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                      if (isCompact) {
                        setShowMap(true);
                        setShowSidebar(false);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        const [lon, lat] = eq.geometry.coordinates;
                        setMapFocus({ lat, lon, zoom: 6, id: eq.id });
                        if (isCompact) {
                          setShowMap(true);
                          setShowSidebar(false);
                        }
                      }
                    }}
                    aria-label={`Center map on ${eq.properties.place}`}
                    title="Center map here"
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{eq.properties.mag}</strong> - {eq.properties.place}
                    <br />
                    {new Date(eq.properties.time).toLocaleString()}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {showMap && (
          <div className="map-wrapper card">
            <MapComponent
              earthquakes={sortedEarthquakes}
              focus={mapFocus}
              onSelect={handleMapSelect}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

```

- Improved scroll behavior for compact screens: if the sidebar list can’t scroll, the page scrolls instead with a header offset.
- Updated: `src/App.jsx`.

If you’d like, I can also adjust offsets based on a CSS variable or measured spacing to keep it consistent with future style changes.

---

**User**

Edit the README.md to account for the latest changes

---

**Cursor**

Let me update the README to document the new selection sync, scroll behavior on small screens, and the non-wrapping map configuration.

```markdown
# Earthquake Visualizer

An interactive web app that visualizes recent earthquakes on a world map using the USGS GeoJSON feed. Built with React + Vite, Leaflet, and React Leaflet.

## Features

- Latest quake auto-centered and selected on load
- Click an earthquake in the sidebar to center/zoom the map
- Clicking a map marker selects/deselects it and syncs with the sidebar
- Selected marker uses a distinct icon and higher z-index
- Sidebar item highlighting for the selected earthquake
- Custom, fully styled and accessible Sort dropdown (keyboard-friendly)
- Sorting by: newest, oldest, largest magnitude, smallest magnitude
- Map constrained to world bounds; repeated wraparound tiles disabled when zoomed out

## Tech Stack

- React 19, Vite 7
- Leaflet 1.9, React Leaflet 5
- Font Awesome (icons)
- ESLint 9

## Data Source

- USGS Earthquake Hazards Program feed: `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson`

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run the dev server:

   ```bash
   npm run dev
   ```

3. Open the app:

   - Vite will print a local URL (typically `http://localhost:5173`).

## Available Scripts

- `npm run dev` – Start the Vite dev server
- `npm run build` – Build for production
- `npm run preview` – Preview the production build locally
- `npm run lint` – Run ESLint

## Project Structure

```
src/
  components/
    MapComponent.jsx      # Map, markers, and recentering logic
    SortSelect.jsx        # Custom accessible sort dropdown
  App.jsx                 # Layout, data fetch, sorting, selection state
  App.css                 # App-wide styles and dropdown styling
  main.jsx                # App bootstrap
```

## Key Behaviors

- Initial center: the newest earthquake (by `properties.time`) is selected and centered.
- Selection from sidebar: clicking a list item sets focus (`lat`, `lon`, `zoom`, `id`) and recenters the map.
- Selection from map: clicking a marker toggles selection and syncs to the sidebar.
- Marker styling: selected marker uses a larger icon and `zIndexOffset` to appear above others.
- Accessibility: custom dropdown supports Arrow Up/Down, Home/End, Enter/Space, Escape; click-outside closes.

### Scrolling behavior

- Wide screens (≥ 960px): the sidebar list scrolls; the selected item is smoothly scrolled near the top of the list.
- Compact screens (< 960px): if the sidebar list cannot scroll, the page scrolls instead with a header offset so the selected item is visible.

## Accessibility Notes

- Sidebar items are keyboard-focusable and activatable via Enter/Space.
- The custom dropdown uses `aria-haspopup=listbox`, `aria-expanded`, and `role=listbox/option` semantics.

## Troubleshooting

- Empty map or no markers: check the network tab for USGS feed availability.
- Marker icons not showing: ensure external icon URLs are reachable.
- Map repeats horizontally when zoomed out: verify `noWrap` on the `TileLayer` and `maxBounds` on the `MapContainer` are set as in `MapComponent.jsx`.
- Dev server port conflicts: set a different port with `vite --port 3000` or update `package.json`.

## Future Enhancements

- Auto-open popup on selected marker and scroll selected sidebar item into view
- Time-range filters (past hour/day/week), magnitude filters
- Persistent user preferences (sort, view mode)

## License

This project is provided as-is for educational/demo purposes.

```

- Updated `README.md` to include:
  - Marker click selection syncing with sidebar.
  - Non-wrapping map configuration.
  - Screen-size-aware scrolling behavior for the selected item.
- Key sections revised: Features, Key Behaviors, new Scrolling behavior subsection, and Troubleshooting.

---

**User**

I want to deploy this on netlify. Guide me through the steps.

---

**Cursor**

### Deploy to Netlify (Git-connected)
- Connect your GitHub repo to Netlify:
  - Push your project to GitHub.
  - In Netlify, “Add new site” → “Import an existing project” → choose your repo.
- Build settings:
  - Build command: `npm run build`
  - Publish directory: `dist`
- Advanced (optional):
  - Node version: set in “Environment variables” as `NODE_VERSION=18` (or your local Node).
  - Add a site name and deploy. Netlify will build on each push to the selected branch.

### Deploy with Netlify CLI (local)
- Install and login:
  - `npm i -g netlify-cli`
  - `netlify login`
- Initialize the site (creates a Netlify site linked to your folder):
  - `netlify init` (choose/create a site)
- Build and deploy:
  - `netlify deploy --build --prod` (runs `npm run build`, uploads `dist/`)

### Optional: netlify.toml (checked into repo)
Add this file to simplify/lock build settings:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"
```

### Notes
- No extra redirects are needed (no client-side routing beyond root).
- Leaflet tiles are loaded from OpenStreetMap and should work fine on Netlify without extra CORS changes.

```plaintext
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"
```

---

**User**

What should be the base directory?

---

**Cursor**

- Base directory: the repository root (`/c:/Projects/earthquakeVisualizer`) — leave “Base directory” empty or set to `.` in Netlify.
- Build command: `npm run build`
- Publish directory: `dist`

Only change “Base directory” if your app lives in a subfolder (e.g., `packages/web`).

---

**User**

what is functions directory?

---

**Cursor**

- The functions directory is where Netlify looks for serverless functions (Netlify Functions). It’s optional and only needed if you want backend endpoints.
- Default location: `netlify/functions` (or whatever you set in `netlify.toml` under `[functions] directory`).
- Not needed for your current static Vite app. You can leave it out.

If you do add one later:
- Example file: `netlify/functions/hello.js`
```js
exports.handler = async () => ({
  statusCode: 200,
  body: JSON.stringify({ message: "Hello from Netlify Functions!" }),
});
```
- It deploys at `/.netlify/functions/hello`.

```javascript
exports.handler = async () => ({
  statusCode: 200,
  body: JSON.stringify({ message: "Hello from Netlify Functions!" }),
});
```

