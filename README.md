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

- Time-range filters (past hour/day/week), magnitude filters
- Persistent user preferences (sort, view mode)

## License

This project is provided as-is for educational/demo purposes.
