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
    // if (focus && mapFocus?.id === focus.id) {
    //   // setMapFocus(null);
    //   return;
    // }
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
    const isScrollable =
      !!container && container.scrollHeight > container.clientHeight;
    if (isScrollable) {
      const top = el.offsetTop - 150;
      container.scrollTo({ top, behavior: "smooth" });
    } else {
      const header = document.querySelector(".app-header");
      const headerHeight = header ? header.offsetHeight : 0;
      const y =
        el.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;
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
