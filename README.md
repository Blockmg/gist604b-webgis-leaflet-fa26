# Vermont Green Space Web Map (Leaflet)

**Student:** Maiya Block Ngaybe
**Course:** GIST 604B – Open Source GIS
**Module:** Module 6 – WebGIS & Full-Stack Orchestration
**University of Arizona**

## Project Description
An interactive Leaflet web map of green space in Vermont, showing parks, rivers and schools from OpenStreetMap. Schools are colored by whether they are within 400 meters (a short walk) of a park, extending the green space access analysis from my Module 5 PostGIS project to the web.

## Tools and Technologies
- Leaflet 1.9.4, JavaScript, HTML, CSS
- GeoJSON (EPSG:4326) exported from PostGIS
- OpenStreetMap data (Geofabrik extract)
- Node.js `http-server` for local development, GitHub Pages for hosting

## What I Did
- Exported point (schools), line (rivers) and polygon (parks) datasets from PostGIS to GeoJSON
- Built a Leaflet map centered on Vermont with an OpenStreetMap basemap, zoom controls and a scale bar
- Loaded and styled each dataset, with popups built from feature attributes
- Organized layers into layer groups with a toggle control, and used map panes to fix the drawing order
- Added a legend and published the map with GitHub Pages

## How to View / Run
- Live map: https://blockmg.github.io/gist604b-webgis-leaflet-fa26/
- Locally: clone the repository, run `npm install`, then `npm start`, and open http://localhost:8080

## Repository Structure
- `index.html` – page structure, loads Leaflet and the custom CSS/JS
- `css/styles.css` – page layout, colors and legend styling
- `js/map.js` – map setup, layers, styling, popups and legend
- `data/` – GeoJSON datasets (schools, rivers, parks)
- `package.json`, `package-lock.json` – local development server setup
