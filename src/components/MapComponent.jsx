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
              click: () => onSelect?.({ lat, lon, zoom: 6, id: eq.id }),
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
