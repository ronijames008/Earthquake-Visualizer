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
                  <div key={eq.id} className="earthquake-item">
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
            <MapComponent earthquakes={sortedEarthquakes} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
