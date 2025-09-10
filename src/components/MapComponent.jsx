import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";

// Simple custom marker icon
const earthquakeIcon = new L.Icon({
  iconUrl: "   https://cdn-icons-png.flaticon.com/512/7945/7945007.png ",
  iconSize: [25, 25],
  iconAnchor: [12, 41],
});

function MapComponent({ earthquakes }) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      style={{ height: "80vh", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />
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
