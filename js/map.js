// map.js
// Vermont green space web map: parks (polygons), rivers (lines) and schools (points)
// Data: OpenStreetMap (Geofabrik), exported from my A5 PostGIS database as GeoJSON (EPSG:4326)
// AI assistance: Claude helped draft this script; I tested it in the browser and checked each layer.

// ============================================
// Step 1: Initialize the map
// ============================================

// Center on Vermont: setView([lat, lon], zoom)
const map = L.map('map').setView([44.0, -72.7], 8);


// ============================================
// Step 2: Add a basemap
// ============================================

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);


// ============================================
// Step 3: Add/customize controls
// ============================================

// Move zoom buttons to the top right
map.zoomControl.setPosition('topright');

// Scale bar in both metric and imperial units
L.control.scale({ metric: true, imperial: true }).addTo(map);


// ============================================
// Step 4: Create layer groups
// ============================================

// The GeoJSON files load asynchronously, so they can finish in any order.
// Custom panes with fixed z-index values guarantee the drawing order:
// parks on the bottom, rivers in the middle, schools on top so they stay clickable.
map.createPane('polygonPane').style.zIndex = 410; // bottom
map.createPane('linePane').style.zIndex = 420;    // middle
map.createPane('pointPane').style.zIndex = 430;   // top

const polygonLayer = L.layerGroup().addTo(map);
const lineLayer = L.layerGroup().addTo(map);
const pointLayer = L.layerGroup().addTo(map);

// Layer control to toggle each dataset on and off
L.control.layers(null, {
  'Schools': pointLayer,
  'Rivers': lineLayer,
  'Parks': polygonLayer
}, { collapsed: false }).addTo(map);


// ============================================
// Step 5: Load polygon data (Parks)
// ============================================

fetch('data/vermont_parks.geojson')
  .then(res => res.json())
  .then(data => {
    L.geoJSON(data, {
      pane: 'polygonPane',

      // Style parks as semi-transparent green polygons
      style: {
        color: '#2f4a2f',
        weight: 1,
        fillColor: '#5a9a4a',
        fillOpacity: 0.5
      },

      // Popup with park name and area
      onEachFeature: function (feature, layer) {
        const p = feature.properties;
        layer.bindPopup(`<strong>${p.name}</strong><br>Park area: ${p.area_ha} ha`);
      }

    }).addTo(polygonLayer);
  })
  .catch(err => console.error('Error loading parks:', err));


// ============================================
// Step 6: Load line data (Rivers)
// ============================================

fetch('data/vermont_rivers.geojson')
  .then(res => res.json())
  .then(data => {
    L.geoJSON(data, {
      pane: 'linePane',

      // Style rivers as blue lines
      style: {
        color: